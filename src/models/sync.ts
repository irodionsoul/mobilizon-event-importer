import { Table, Column, Model, HasMany, ForeignKey, BelongsTo, BelongsToMany, CreatedAt, UpdatedAt, PrimaryKey } from 'sequelize-typescript';
import { User } from './user.js';
import { Destination } from './destination.js';

export enum SOURCE_TYPES {
  MBZ_SOURCE = 'MBZ_SOURCE',
  ICS_SOURCE = 'ICS_SOURCE',
  MEETUP_SOURCE = 'MEETUP_SOURCE',
  EVENTBRITE_SOURCE = 'EVENTBRITE_SOURCE',
  FB_SOURCE = 'FB_SOURCE'
}

@Table({ tableName: 'sync_sources' })
export class SyncSource extends Model {
  @PrimaryKey
  @Column
  declare url: string;

  @Column
  declare name: string;

  @Column
  declare image: string;

  @Column
  declare sourceType: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @Column
  declare lastCrawledAt: Date;

  @Column
  declare lastCrawlErrorMessage: string;

  @HasMany(() => SyncRelation, 'sourceId')
  declare syncRelations: SyncRelation[];

  @ForeignKey(() => User)
  @Column
  declare userId: number;

  @BelongsTo(() => User, 'userId')
  declare user: ReturnType<() => User>;
}

@Table({ tableName: 'sync_relations' })
export class SyncRelation extends Model {
  @BelongsTo(() => SyncSource, 'sourceId')
  declare source: SyncSource;

  @ForeignKey(() => SyncSource)
  @PrimaryKey
  @Column
  declare sourceId: number;

  @BelongsTo(() => Destination, 'destinationId')
  declare destination: ReturnType<() => Destination>;

  @ForeignKey(() => Destination)
  @PrimaryKey
  @Column
  declare destinationId: number;

  @Column
  declare refreshRate: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @Column
  declare lastSyncedAt: Date;

  @Column
  declare lastSyncErrorMessage: string;
}