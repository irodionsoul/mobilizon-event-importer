import { Table, Column, Model, HasMany, ForeignKey, BelongsTo, CreatedAt, UpdatedAt } from 'sequelize-typescript';
import { User } from './user.js';

@Table({ tableName: 'mbz_oauth_applications' })
export class MobilizonOAuthApplication extends Model {
  @Column
  declare name: string;

  @Column
  declare hostname: string;

  @Column
  declare client_id: string;

  @Column
  declare client_secret: string;

  @Column
  declare scopes: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @HasMany(() => MobilizonOAuthApplicationToken, 'appId')
  declare tokens: MobilizonOAuthApplicationToken[];
}

@Table({ tableName: 'mbz_oauth_application_tokens' })
export class MobilizonOAuthApplicationToken extends Model {
  @Column
  declare federatedIdentity: string;

  @Column
  declare accessToken: string;

  @Column
  declare refreshToken: string;

  @Column
  declare scopes: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @ForeignKey(() => MobilizonOAuthApplication)
  @Column
  declare appId: number;

  @BelongsTo(() => MobilizonOAuthApplication, 'appId')
  declare app: MobilizonOAuthApplication;

  @ForeignKey(() => User)
  @Column
  declare userId: number;

  @BelongsTo(() => User, 'userId')
  declare user: ReturnType<() => User>;
}