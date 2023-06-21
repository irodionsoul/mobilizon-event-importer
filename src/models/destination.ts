import { Table, Column, Model, BelongsTo, CreatedAt, UpdatedAt, ForeignKey, HasMany } from 'sequelize-typescript';
import { User } from './user.js';
import { SyncRelation } from './sync.js';

@Table({ tableName: 'destinations' })
export class Destination extends Model {
  @Column
  declare targetUrl: string;

  @Column
  declare name: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @HasMany(() => SyncRelation, 'destinationId')
  declare syncRelations: ReturnType<() => SyncRelation>;;

  @BelongsTo(() => User, 'userId')
  declare user: ReturnType<() => User>;

  @ForeignKey(() => User)
  @Column
  declare userId: number;
}
