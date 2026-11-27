import { injectable } from 'inversify';
import { createClient } from 'redis';
import { Order } from '../domain/Order';
import { IOrderQueue } from './IOrderQueue';
export const NOME_DA_FILA = 'fila:emails';

@injectable()
export class RedisOrderQueue implements IOrderQueue {
  private redis = createClient({ url: process.env.REDIS_URL });

  async publish(order: Order): Promise<void> {
    if (!this.redis.isOpen) {
      await this.redis.connect();
    }
    await this.redis.lPush(NOME_DA_FILA, JSON.stringify(order));
  }
}