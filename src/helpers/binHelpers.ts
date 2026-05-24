import { BinsController } from '../controllers/binController.js';

type BinBody = Record<string, unknown>;

export async function createTestBin(controller: BinsController, body: BinBody, binName?: string) {
  const response = await controller.createBin(body, binName);
  const data = await response.json();

  return {
    response,
    data,
    binId: data.metadata.id as string,
  };
}
