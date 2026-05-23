import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async findAll(projectId: number, userId: number) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException(`projeto #${projectId} nao encontrado`);
    if (project.ownerId !== userId) throw new ForbiddenException('acesso negado');

    return this.prisma.task.findMany({
      where: { projectId },
      include: {
        assignee: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number, userId: number) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        assignee: { select: { id: true, name: true } },
        project: { select: { id: true, title: true, ownerId: true } },
        tags: { include: { tag: true } },
      },
    });

    if (!task) throw new NotFoundException(`tarefa #${id} nao encontrada`);
    if (task.project.ownerId !== userId) throw new ForbiddenException('acesso negado');

    return task;
  }

  async create(dto: CreateTaskDto, userId: number) {
    const project = await this.prisma.project.findUnique({ where: { id: dto.projectId } });
    if (!project) throw new NotFoundException(`projeto #${dto.projectId} nao encontrado`);
    if (project.ownerId !== userId) throw new ForbiddenException('acesso negado');

    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        projectId: dto.projectId,
        assigneeId: dto.assigneeId,
      },
    });
  }

  async update(id: number, dto: UpdateTaskDto, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.task.update({
      where: { id },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });
  }

  async remove(id: number, userId: number) {
    await this.findOne(id, userId);
    await this.prisma.taskTag.deleteMany({ where: { taskId: id } });
    return this.prisma.task.delete({ where: { id } });
  }
}
