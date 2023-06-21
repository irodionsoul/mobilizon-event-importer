import { Table, Column, Model, BelongsTo, CreatedAt, UpdatedAt, ForeignKey } from 'sequelize-typescript';
import { User } from './user.js';

@Table({ tableName: 'webooks' })
export class WebHook extends Model {
  @Column
  declare targetUrl: string;

  @Column
  declare name: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @Column
  declare lastSentAt: Date;

  @Column
  declare lastSentErrorMessage: string;

  @Column
  declare encryptedToken: string;

  @Column
  declare encryptedTokenIV: string;

  @BelongsTo(() => User, 'userId')
  declare user: ReturnType<() => User>;

  @ForeignKey(() => User)
  @Column
  declare userId: number;
}
