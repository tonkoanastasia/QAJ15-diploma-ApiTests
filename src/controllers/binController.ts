import 'dotenv/config';

export class BinsController {
  baseUrl = 'https://api.jsonbin.io/v3';

  async createBin(body: object, binName?: string) {
    return await fetch(`${this.baseUrl}/b`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': process.env.X_MASTER_KEY as string,
        ...(binName ? { 'X-Bin-Name': binName } : {}),
      },
      body: JSON.stringify(body),
    });
  }

  async readBin(binId: string) {
    return await fetch(`${this.baseUrl}/b/${binId}`, {
      method: 'GET',
      headers: {
        'X-Master-Key': process.env.X_MASTER_KEY as string,
      },
    });
  }

  async readBinWithoutMeta(binId: string) {
    return await fetch(`${this.baseUrl}/b/${binId}?meta=false`, {
      method: 'GET',
      headers: {
        'X-Master-Key': process.env.X_MASTER_KEY as string,
      },
    });
  }

  async updateBin(binId: string, body: object) {
    return await fetch(`${this.baseUrl}/b/${binId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': process.env.X_MASTER_KEY as string,
      },
      body: JSON.stringify(body),
    });
  }

  async deleteBin(binId: string) {
    return await fetch(`${this.baseUrl}/b/${binId}`, {
      method: 'DELETE',
      headers: {
        'X-Master-Key': process.env.X_MASTER_KEY as string,
      },
    });
  }
}
