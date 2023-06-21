import { Table, Column, Model, BelongsTo, CreatedAt, UpdatedAt, ForeignKey } from 'sequelize-typescript';
import { User } from './user.js';

@Table({ tableName: 'fb_users' })
export class FacebookUser extends Model {
  @Column
  declare fbId: string;

  @Column
  declare name: string;

  @Column
  declare email: string;

  @Column
  declare longLivedUserToken: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @BelongsTo(() => User, 'userId')
  declare user: ReturnType<() => User>;

  @ForeignKey(() => User)
  @Column
  declare userId: number;
}