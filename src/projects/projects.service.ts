import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: number) {
    return this.prisma.project.findMany({
      where: { ownerId: userId },
      include: {
        owner: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number, userId: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true } },
        tasks: {
          include: { assignee: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!project) throw new NotFoundException(`projeto #${id} nao encontrado`);
    if (project.ownerId !== userId) throw new ForbiddenException('acesso negado');

    return project;
  }

  create(dto: CreateProjectDto, userId: number) {
    return this.prisma.project.create({
      data: {
        title: dto.title,
        description: dto.description,
        ownerId: userId,
      },
    });
  }

  async update(id: number, dto: Partial<CreateProjectDto>, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.project.update({
      where: { id },
      data: { title: dto.title, description: dto.description },
    });
  }

  async remove(id: number, userId: number) {
    await this.findOne(id, userId);
    await this.prisma.task.deleteMany({ where: { projectId: id } });
    return this.prisma.project.delete({ where: { id } });
  }
}
