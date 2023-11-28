import { Table, Column, Model, BelongsTo, CreatedAt, UpdatedAt, ForeignKey, DataType } from 'sequelize-typescript';
import { User } from './user.js';

@Table({ tableName: 'webooks' })
export class WebHook extends Model {
  @Column(DataType.STRING)
  declare targetUrl: string;

  @Column(DataType.STRING)
  declare name: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @Column(DataType.DATE)
  declare lastSentAt: Date;

  @Column(DataType.STRING)
  declare lastSentErrorMessage: string;

  @Column(DataType.STRING)
  declare encryptedToken: string;

  @Column(DataType.STRING)
  declare encryptedTokenIV: string;

  @BelongsTo(() => User, 'userId')
  declare user: ReturnType<() => User>;

  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  declare userId: number;
}
