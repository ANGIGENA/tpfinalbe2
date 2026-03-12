import { TicketDAO } from '../dao/mongo/ticket.dao.js';

export class TicketRepository {
  constructor() {
    this.dao = new TicketDAO();
  }

  async create(data) {
    return this.dao.create(data);
  }

  async getByCode(code) {
    return this.dao.getByCode(code);
  }

  async getByPurchaser(email) {
    return this.dao.getByPurchaser(email);
  }
}
