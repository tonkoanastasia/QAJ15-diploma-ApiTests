import 'dotenv/config';
import { BinsController } from '../src/controllers/binController.js';

describe('Create Bin Test Suite', () => {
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

  test('create bin with simple object', async () => {
    const response = await controller.createBin(
      {
        name: 'Anastasia',
        age: 25,
      },
      'Anastasia Test Bin'
    );

    const data = await response.json();
    currentBinId = data.metadata.id;

    expect(response.status).toBe(200);
    expect(data.metadata.id).toBeDefined();
    expect(data.metadata.name).toBe('Anastasia Test Bin');
    expect(data.record.name).toBe('Anastasia');
    expect(data.record.age).toBe(25);
  });

  test('create bin with large body', async () => {
    const largeText = 'a'.repeat(20_000);

    const response = await controller.createBin({
      text: largeText,
    });

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.metadata.id).toBeDefined();

    currentBinId = data.metadata.id;

    expect(data.record.text).toHaveLength(20_000);
    expect(data.record.text).toBe(largeText);
  });

  test('create bin with nested object', async () => {
    const response = await controller.createBin({
      user: {
        name: 'Anastasia',
        hobby: 'snowboarding',
      },
    });

    const data = await response.json();
    currentBinId = data.metadata.id;

    expect(response.status).toBe(200);
    expect(data.metadata.id).toBeDefined();
    expect(data.record.user.name).toBe('Anastasia');
    expect(data.record.user.hobby).toBe('snowboarding');
  });

  test('create bin with valid object containing different field types', async () => {
    const response = await controller.createBin({
      isQa: true,
      age: 25,
      name: 'Anastasia',
    });

    const data = await response.json();
    currentBinId = data.metadata.id;

    expect(response.status).toBe(200);
    expect(data.metadata.id).toBeDefined();
    expect(data.record.isQa).toBe(true);
    expect(data.record.age).toBe(25);
    expect(data.record.name).toBe('Anastasia');
  });

  test('return error when Content-Type header is missing', async () => {
    const response = await fetch(`${baseUrl}/b`, {
      method: 'POST',
      headers: {
        'X-Master-Key': masterKey,
      },
      body: JSON.stringify({
        name: 'No content',
      }),
    });

    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toBe('You need to pass Content-Type set to application/json');
  });

  test('return error when body is empty', async () => {
    const response = await fetch(`${baseUrl}/b`, {
      method: 'POST',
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
    const response = await fetch(`${baseUrl}/b`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': 'invalid_master_key',
      },
      body: JSON.stringify({
        name: 'Invalid key',
      }),
    });

    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.message).toBe('Invalid X-Master-Key provided');
  });
});
