import 'reflect-metadata';
import 'dotenv/config';
import { createClient } from 'redis';
import { container } from './container/container';
import { NotificationService } from './services/NotificationService';
import { NOME_DA_FILA } from './filas/RedisOrderQueue';

async function iniciar() {
  const notificacao = container.get(NotificationService);

  const redis = createClient({ url: process.env.REDIS_URL });
  await redis.connect();
  console.log('Worker esperando pedidos na fila...');
  while (true) {
    
    const resultado = await redis.brPop(NOME_DA_FILA, 0);
    if (!resultado) continue;

    const pedido = JSON.parse(resultado.element);

    try {
      const link = await notificacao.orderConfirmed(pedido);
      console.log(`E-mail do pedido #${pedido.id} enviado: ${link}`);
    } catch (erro: any) {
      console.log(`Erro ao enviar o e-mail do pedido #${pedido.id}: ${erro.message}`);
    }
  }
}

iniciar();