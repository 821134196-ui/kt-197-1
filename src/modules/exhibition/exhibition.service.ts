import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, FindOptionsWhere } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Exhibition } from './entities/exhibition.entity';
import { Venue } from './entities/venue.entity';
import { Hall } from './entities/hall.entity';
import { Zone } from './entities/zone.entity';
import { CreateExhibitionDto, UpdateExhibitionDto, QueryExhibitionDto } from './dto/exhibition.dto';
import { createPaginatedResponse, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { ExhibitionStatus } from '../../common/enums/business.enum';

@Injectable()
export class ExhibitionService {
  constructor(
    @InjectRepository(Exhibition) private exhibitionRepository: Repository<Exhibition>,
    @InjectRepository(Venue) private venueRepository: Repository<Venue>,
    @InjectRepository(Hall) private hallRepository: Repository<Hall>,
    @InjectRepository(Zone) private zoneRepository: Repository<Zone>,
  ) {}

  async create(createDto: CreateExhibitionDto, userId: string): Promise<Exhibition> {
    const existing = await this.exhibitionRepository.findOne({ where: { code: createDto.code } as any });
    if (existing) {
      throw new BadRequestException('展会编号已存在');
    }

    const exhibition = this.exhibitionRepository.create({
      ...createDto,
      status: ExhibitionStatus.DRAFT,
      createdBy: userId,
    }) as Exhibition;

    return this.exhibitionRepository.save(exhibition);
  }

  async findAll(query: QueryExhibitionDto): Promise<PaginatedResponseDto<Exhibition>> {
    const where: FindOptionsWhere<Exhibition> = {};

    if (query.name) {
      where.name = Like(`%${query.name}%`);
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.category) {
      where.category = query.category;
    }

    const [list, total] = await this.exhibitionRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async findOne(id: string): Promise<Exhibition> {
    const exhibition = await this.exhibitionRepository.findOne({
      where: { id } as any,
      relations: ['halls', 'halls.zones'],
    });
    if (!exhibition) {
      throw new NotFoundException('展会不存在');
    }
    return exhibition;
  }

  async update(id: string, updateDto: UpdateExhibitionDto, userId: string): Promise<Exhibition> {
    const exhibition = await this.findOne(id);

    if (updateDto.code && updateDto.code !== exhibition.code) {
      const existing = await this.exhibitionRepository.findOne({ where: { code: updateDto.code } as any });
      if (existing) {
        throw new BadRequestException('展会编号已存在');
      }
    }

    Object.assign(exhibition, updateDto, { updatedBy: userId });
    return this.exhibitionRepository.save(exhibition);
  }

  async remove(id: string): Promise<void> {
    const exhibition = await this.findOne(id);
    await this.exhibitionRepository.softDelete(id);
  }

  async updateStatus(id: string, status: ExhibitionStatus, userId: string): Promise<Exhibition> {
    const exhibition = await this.findOne(id);
    exhibition.status = status;
    exhibition.updatedBy = userId;
    return this.exhibitionRepository.save(exhibition);
  }

  async getDashboard(id: string): Promise<any> {
    const exhibition = await this.findOne(id);

    const halls = await this.hallRepository.find({ where: { exhibitionId: id } as any });
    const hallIds = halls.map((h) => h.id);
    const zones = await this.zoneRepository.find({ where: { hallId: hallIds as any } });

    return {
      exhibition,
      hallCount: halls.length,
      zoneCount: zones.length,
      totalArea: zones.reduce((sum, z) => sum + z.area, 0),
      totalBoothCount: zones.reduce((sum, z) => sum + z.boothCount, 0),
    };
  }

  async createHall(exhibitionId: string, hallData: Partial<Hall>, userId: string): Promise<Hall> {
    const exhibition = await this.findOne(exhibitionId);
    const hall = this.hallRepository.create({
      ...hallData,
      exhibitionId,
      createdBy: userId,
    }) as Hall;
    return this.hallRepository.save(hall);
  }

  async getHalls(exhibitionId: string): Promise<Hall[]> {
    return this.hallRepository.find({
      where: { exhibitionId } as any,
      relations: ['zones'],
      order: { createdAt: 'ASC' } as any,
    });
  }

  async createZone(hallId: string, zoneData: Partial<Zone>, userId: string): Promise<Zone> {
    const hall = await this.hallRepository.findOne({ where: { id: hallId } as any });
    if (!hall) {
      throw new NotFoundException('展馆不存在');
    }

    const zone = this.zoneRepository.create({
      ...zoneData,
      hallId,
      createdBy: userId,
    }) as Zone;
    return this.zoneRepository.save(zone);
  }

  async getZones(hallId: string): Promise<Zone[]> {
    return this.zoneRepository.find({
      where: { hallId } as any,
      relations: ['booths'],
      order: { sortOrder: 'ASC' } as any,
    });
  }

  async createVenue(venueData: Partial<Venue>, userId: string): Promise<Venue> {
    const venue = this.venueRepository.create({
      ...venueData,
      code: venueData.code || `VENUE-${uuidv4().slice(0, 8).toUpperCase()}`,
      createdBy: userId,
    }) as Venue;
    return this.venueRepository.save(venue);
  }

  async getVenues(): Promise<Venue[]> {
    return this.venueRepository.find({ order: { createdAt: 'DESC' } as any });
  }
}
