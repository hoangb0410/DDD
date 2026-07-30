import { Global, Module } from '@nestjs/common';
import { DomainEventDispatcher } from './application/domain-event.dispatcher';

/**
 * Module chứa hạ tầng dùng chung cho mọi Bounded Context.
 * @Global để các module khác inject DomainEventDispatcher không cần import lại.
 */
@Global()
@Module({
  providers: [DomainEventDispatcher],
  exports: [DomainEventDispatcher],
})
export class SharedModule {}
