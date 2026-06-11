import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In, FindOptionsWhere } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Exhibitor } from './entities/exhibitor.entity';
import { Contact } from './entities/contact.entity';
import { ExhibitorCategory } from './entities/exhibitor-category.entity';
import { ExhibitorHistory } from './entities/exhibitor-history.entity';
import {
  CreateExhibitorDto,
  UpdateExhibitorDto,
  QueryExhibitorDto,
  AuditExhibitorDto,
  AssignBoothDto,
  CreateCategoryDto,
  CreateContactDto,
} from './dto/exhibitor.dto';
import { createPaginatedResponse, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { ExhibitorStatus, BoothStatus } from '../../common/enums/business.enum';
import { Booth } from '../exhibition/entities/booth.entity';

@Injectable()
export class ExhibitorService {
  constructor(
    @InjectRepository(Exhibitor) private exhibitorRepository: Repository<Exhibitor>,
    @InjectRepository(Contact) private contactRepository: Repository<Contact>,
    @InjectRepository(ExhibitorCategory) private categoryRepository: Repository<ExhibitorCategory>,
    @InjectRepository(ExhibitorHistory) private historyRepository: Repository<ExhibitorHistory>,
    @InjectRepository(Booth) private boothRepository: Repository<Booth>,
  ) {}

  async create(createDto: CreateExhibitorDto, userId: string): Promise<Exhibitor> {
    const existing = await this.exhibitorRepository.findOne({
      where: [{ code: createDto.code }, { companyName: createDto.companyName }],
    });

    if (existing) {
      if (existing.code === createDto.code) {
        throw new ConflictException('展商编号已存在');
      }
      throw new ConflictException('公司名称已存在');
    }

    const exhibitor = this.exhibitorRepository.create({
      ...createDto,
      status: ExhibitorStatus.PENDING,
      createdBy: userId,
    });

    const savedExhibitor = await this.exhibitorRepository.save(exhibitor);

    if (createDto.contacts && createDto.contacts.length > 0) {
      const contacts = createDto.contacts.map((c) =>
        this.contactRepository.create({
          ...c,
          exhibitorId: savedExhibitor.id,
          createdBy: userId,
        }),
      );
      await this.contactRepository.save(contacts);
      savedExhibitor.contacts = contacts;
    }

    return savedExhibitor;
  }

  async register(createDto: CreateExhibitorDto): Promise<Exhibitor> {
    return this.create(createDto, 'system');
  }

  async findAll(query: QueryExhibitorDto): Promise<PaginatedResponseDto<Exhibitor>> {
    const where: FindOptionsWhere<Exhibitor> = {};

    if (query.keyword) {
      where.companyName = Like(`%${query.keyword}%`);
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.province) {
      where.province = query.province;
    }
    if (query.city) {
      where.city = query.city;
    }
    if (query.customerLevel) {
      where.customerLevel = query.customerLevel;
    }
    if (query.sourceChannel) {
      where.sourceChannel = query.sourceChannel;
    }
    if (query.isOldCustomer !== undefined) {
      where.isOldCustomer = query.isOldCustomer;
    }

    const [list, total] = await this.exhibitorRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      relations: ['contacts'],
      order: { createdAt: 'DESC' },
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async findOne(id: string): Promise<Exhibitor> {
    const exhibitor = await this.exhibitorRepository.findOne({
      where: { id },
      relations: ['contacts', 'history'],
    });
    if (!exhibitor) {
      throw new NotFoundException('展商不存在');
    }
    return exhibitor;
  }

  async update(id: string, updateDto: UpdateExhibitorDto, userId: string): Promise<Exhibitor> {
    const exhibitor = await this.findOne(id);

    if (updateDto.code && updateDto.code !== exhibitor.code) {
      const existing = await this.exhibitorRepository.findOne({ where: { code: updateDto.code } });
      if (existing) {
        throw new ConflictException('展商编号已存在');
      }
    }

    if (updateDto.companyName && updateDto.companyName !== exhibitor.companyName) {
      const existing = await this.exhibitorRepository.findOne({ where: { companyName: updateDto.companyName } });
      if (existing) {
        throw new ConflictException('公司名称已存在');
      }
    }

    Object.assign(exhibitor, updateDto, { updatedBy: userId });

    if (updateDto.contacts) {
      await this.contactRepository.delete({ exhibitorId: id });
      const contacts = updateDto.contacts.map((c) =>
        this.contactRepository.create({
          ...c,
          exhibitorId: id,
          createdBy: userId,
        }),
      );
      await this.contactRepository.save(contacts);
      exhibitor.contacts = contacts;
    }

    return this.exhibitorRepository.save(exhibitor);
  }

  async remove(id: string): Promise<void> {
    const exhibitor = await this.findOne(id);
    if (exhibitor.status === ExhibitorStatus.APPROVED) {
      throw new BadRequestException('已审核通过的展商不能删除');
    }
    await this.exhibitorRepository.softDelete(id);
  }

  async audit(id: string, auditDto: AuditExhibitorDto, userId: string): Promise<Exhibitor> {
    const exhibitor = await this.findOne(id);

    if (exhibitor.status !== ExhibitorStatus.PENDING) {
      throw new BadRequestException('只有待审核状态的展商可以审核');
    }

    exhibitor.status = auditDto.status;
    exhibitor.auditedBy = userId;
    exhibitor.auditedAt = new Date();
    exhibitor.auditRemark = auditDto.remark;
    exhibitor.updatedBy = userId;

    return this.exhibitorRepository.save(exhibitor);
  }

  async addContact(exhibitorId: string, contactDto: CreateContactDto, userId: string): Promise<Contact> {
    const exhibitor = await this.findOne(exhibitorId);

    if (contactDto.isPrimary) {
      await this.contactRepository.update(
        { exhibitorId, isPrimary: true },
        { isPrimary: false, updatedBy: userId },
      );
    }

    const contact = this.contactRepository.create({
      ...contactDto,
      exhibitorId,
      createdBy: userId,
    });

    return this.contactRepository.save(contact);
  }

  async updateContact(contactId: string, contactDto: Partial<CreateContactDto>, userId: string): Promise<Contact> {
    const contact = await this.contactRepository.findOne({ where: { id: contactId } });
    if (!contact) {
      throw new NotFoundException('联系人不存在');
    }

    if (contactDto.isPrimary) {
      await this.contactRepository.update(
        { exhibitorId: contact.exhibitorId, isPrimary: true },
        { isPrimary: false, updatedBy: userId },
      );
    }

    Object.assign(contact, contactDto, { updatedBy: userId });
    return this.contactRepository.save(contact);
  }

  async removeContact(contactId: string): Promise<void> {
    const contact = await this.contactRepository.findOne({ where: { id: contactId } });
    if (!contact) {
      throw new NotFoundException('联系人不存在');
    }
    await this.contactRepository.softDelete(contactId);
  }

  async assignBooth(exhibitorId: string, assignDto: AssignBoothDto, userId: string): Promise<number> {
    const exhibitor = await this.findOne(exhibitorId);

    if (exhibitor.status !== ExhibitorStatus.APPROVED) {
      throw new BadRequestException('只有已审核通过的展商可以分配展位');
    }

    const booths = await this.boothRepository.find({ where: { id: In(assignDto.boothIds) } });

    let count = 0;
    for (const booth of booths) {
      if (booth.status !== BoothStatus.AVAILABLE) {
        continue;
      }

      booth.exhibitorId = exhibitorId;
      booth.updatedBy = userId;
      await this.boothRepository.save(booth);

      const history = this.historyRepository.findOne({
        where: { exhibitorId, exhibitionId: assignDto.exhibitionId },
      });

      if (!history) {
        await this.historyRepository.save(
          this.historyRepository.create({
            exhibitorId,
            exhibitionId: assignDto.exhibitionId,
            exhibitionName: '',
            boothId: booth.id,
            boothCode: booth.code,
            area: booth.area,
            year: new Date().getFullYear(),
            createdBy: userId,
          }),
        );
      }

      count++;
    }

    return count;
  }

  async createCategory(createDto: CreateCategoryDto, userId: string): Promise<ExhibitorCategory> {
    const existing = await this.categoryRepository.findOne({ where: { code: createDto.code } });
    if (existing) {
      throw new ConflictException('分类编码已存在');
    }

    let level = 1;
    if (createDto.parentId) {
      const parent = await this.categoryRepository.findOne({ where: { id: createDto.parentId } });
      if (!parent) {
        throw new NotFoundException('父级分类不存在');
      }
      level = parent.level + 1;
    }

    const category = this.categoryRepository.create({
      ...createDto,
      level,
      createdBy: userId,
    });

    return this.categoryRepository.save(category);
  }

  async getCategories(parentId?: string): Promise<ExhibitorCategory[]> {
    const where: any = { enabled: true };
    if (parentId !== undefined) {
      where.parentId = parentId;
    }
    return this.categoryRepository.find({
      where,
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  async getTreeCategories(): Promise<any[]> {
    const categories = await this.categoryRepository.find({
      where: { enabled: true },
      order: { sortOrder: 'ASC' },
    });

    const buildTree = (parentId?: string): any[] => {
      return categories
        .filter((c) => c.parentId === parentId)
        .map((c) => ({
          ...c,
          children: buildTree(c.id),
        }));
    };

    return buildTree();
  }

  async getHistory(exhibitorId: string): Promise<ExhibitorHistory[]> {
    return this.historyRepository.find({
      where: { exhibitorId },
      order: { year: 'DESC' },
    });
  }

  async getExhibitorBooths(exhibitorId: string, exhibitionId?: string): Promise<Booth[]> {
    const where: any = { exhibitorId };
    if (exhibitionId) {
      const booths = await this.boothRepository.find({
        where,
        relations: ['zone', 'zone.hall'],
      });
      return booths.filter((b) => b.zone?.hall?.exhibitionId === exhibitionId);
    }
    return this.boothRepository.find({
      where,
      relations: ['zone', 'zone.hall'],
    });
  }

  async getStatistics(): Promise<any> {
    const total = await this.exhibitorRepository.count();
    const pending = await this.exhibitorRepository.count({ where: { status: ExhibitorStatus.PENDING } });
    const approved = await this.exhibitorRepository.count({ where: { status: ExhibitorStatus.APPROVED } });
    const rejected = await this.exhibitorRepository.count({ where: { status: ExhibitorStatus.REJECTED } });
    const oldCustomers = await this.exhibitorRepository.count({ where: { isOldCustomer: true } });

    const provinces = await this.exhibitorRepository
      .createQueryBuilder('e')
      .select('e.province, COUNT(*) as count')
      .where('e.province IS NOT NULL')
      .groupBy('e.province')
      .orderBy('count', 'DESC')
      .limit(10)
      .getRawMany();

    return {
      total,
      pending,
      approved,
      rejected,
      oldCustomers,
      provinces,
    };
  }
}
