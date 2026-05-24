import 'dotenv/config';
import { BinsController } from '../src/controllers/binController.js';
import { createTestBin } from '../src/helpers/binHelpers.js';

describe('Read Bin Test Suite', () => {
  const controller = new BinsController();
  const baseUrl = 'https://api.jsonbin.io/v3';

  let currentBinId: string | null = null;

  afterEach(async () => {
    if (currentBinId) {
      await controller.deleteBin(currentBinId);
      currentBinId = null;
    }
  });

  test('return created bin by id', async () => {
    const { binId } = await createTestBin(controller, {
      name: 'Test Nastya',
      age: 25,
    });

    currentBinId = binId;

    const readResponse = await controller.readBin(binId);
    const readData = await readResponse.json();

    expect(readResponse.status).toBe(200);
    expect(readData.metadata.id).toBe(binId);
    expect(readData.record.name).toBe('Test Nastya');
    expect(readData.record.age).toBe(25);
  });

  test('read named bin and return metadata name', async () => {
    const { binId } = await createTestBin(
      controller,
      {
        name: 'Nastya Bin',
        team: 'Test',
      },
      'Named Bin'
    );

    currentBinId = binId;

    const readResponse = await controller.readBin(binId);
    const readData = await readResponse.json();

    expect(readResponse.status).toBe(200);
    expect(readData.metadata.id).toBe(binId);
    expect(readData.metadata.name).toBe('Named Bin');
    expect(readData.record.name).toBe('Nastya Bin');
    expect(readData.record.team).toBe('Test');
  });

  test('read bin with meta=false', async () => {
    const { binId } = await createTestBin(controller, {
      name: 'Without Meta data',
      age: 12,
    });

    currentBinId = binId;

    const readResponse = await controller.readBinWithoutMeta(binId);
    const readData = await readResponse.json();

    expect(readResponse.status).toBe(200);
    expect(readData.name).toBe('Without Meta data');
    expect(readData.age).toBe(12);
    expect(readData.metadata).toBeUndefined();
  });

  test('return error when bin id is invalid', async () => {
    const response = await controller.readBin('invalidbin_id');
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toContain('Invalid Bin Id');
  });

  test('should return error when X-Master-Key is invalid', async () => {
    const { binId } = await createTestBin(controller, {
      name: 'My bin',
    });

    currentBinId = binId;

    const response = await fetch(`${baseUrl}/b/${binId}`, {
      method: 'GET',
      headers: {
        'X-Master-Key': 'fevhbfevbwficicwo',
      },
    });

    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.message).toContain(
      "X-Master-Key is invalid or the bin doesn't belong to your account"
    );
  });
});
