import 'dotenv/config';
import { BinsController } from '../src/controllers/binController.js';
import { createTestBin } from '../src/helpers/binHelpers.js';

describe('Update Bin Test Suite', () => {
  const controller = new BinsController();
  const baseUrl = 'https://api.jsonbin.io/v3';
  const masterKey = process.env.X_MASTER_KEY as string;

  let currentBinId: string | null = null;

  afterEach(async () => {
    if (currentBinId) {
      await controller.deleteBin(currentBinId);
      currentBinId = null;
    }
  });

  test('update named bin and verify updated values', async () => {
    const { binId } = await createTestBin(
      controller,
      {
        name: 'Nastya',
        team: 'QA',
      },
      'Update Bin'
    );

    currentBinId = binId;

    const updateResponse = await controller.updateBin(binId, {
      name: 'Misha',
      team: 'DevOps',
    });

    const updateData = await updateResponse.json();

    expect(updateResponse.status).toBe(200);
    expect(updateData.record.name).toBe('Misha');
    expect(updateData.record.team).toBe('DevOps');

    const readResponse = await controller.readBin(binId);
    const readData = await readResponse.json();

    expect(readResponse.status).toBe(200);
    expect(readData.metadata.id).toBe(binId);
    expect(readData.record.name).toBe('Misha');
    expect(readData.record.team).toBe('DevOps');
  });

  test('return error for missing Content-Type header', async () => {
    const { binId } = await createTestBin(controller, {
      name: 'Original bin',
    });

    currentBinId = binId;

    const response = await fetch(`${baseUrl}/b/${binId}`, {
      method: 'PUT',
      headers: {
        'X-Master-Key': masterKey,
      },
      body: JSON.stringify({
        name: 'Update without content type header',
      }),
    });

    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toBe('You need to pass Content-Type set to application/json');
  });

  test('return error when update with empty body', async () => {
    const { binId } = await createTestBin(controller, {
      name: 'Organization bin',
    });

    currentBinId = binId;

    const response = await fetch(`${baseUrl}/b/${binId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': masterKey,
      },
      body: '',
    });

    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toBe('Bin cannot be blank');
  });

  test('return error when X-Master-Key is invalid', async () => {
    const { binId } = await createTestBin(controller, {
      name: 'Original bin',
    });

    currentBinId = binId;

    const response = await fetch(`${baseUrl}/b/${binId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': 'invalid_master_key',
      },
      body: JSON.stringify({
        name: 'Cannot update',
      }),
    });

    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.message).toBe(
      'Invalid X-Master-Key provided or the bin does not belong to your account'
    );
  });

  test('return error for invalid bin id', async () => {
    const response = await controller.updateBin('invalidbin_id', {
      name: 'Fail to update',
    });

    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toContain('Invalid Bin Id');
  });
});
