import 'dotenv/config';
import { BinsController } from '../src/controllers/binController.js';

describe('Delete Bin Test Suite', () => {
  const controller = new BinsController();
  const baseUrl = 'https://api.jsonbin.io/v3';

  test('delete existing bin', async () => {
    const createResponse = await controller.createBin({
      name: 'Delete',
    });

    const createData = await createResponse.json();
    const binId = createData.metadata.id;

    const deleteResponse = await controller.deleteBin(binId);
    const deleteData = await deleteResponse.json();

    expect(deleteResponse.status).toBe(200);
    expect(deleteData.message).toBe('Bin deleted successfully');
  });

  test('return error when reading deleted bin', async () => {
    const createResponse = await controller.createBin({
      name: 'Delete & read',
    });

    const createData = await createResponse.json();
    const binId = createData.metadata.id;

    const deleteResponse = await controller.deleteBin(binId);
    const deleteData = await deleteResponse.json();

    expect(deleteResponse.status).toBe(200);
    expect(deleteData.message).toBe('Bin deleted successfully');

    const readResponse = await controller.readBin(binId);
    const readData = await readResponse.json();

    expect(readResponse.status).toBe(404);
    expect(readData.message).toBe("Bin not found or it doesn't belong to your account");
  });

  test('return error when deleting a bin with invalid id', async () => {
    const response = await controller.deleteBin('invalidbinid');
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toBe('Invalid Bin Id provided');
  });

  test('return error when deleting with invalid X-Master-Key', async () => {
    const createResponse = await controller.createBin({
      name: 'Nastya bin',
    });

    const createData = await createResponse.json();
    const binId = createData.metadata.id;

    const response = await fetch(`${baseUrl}/b/${binId}`, {
      method: 'DELETE',
      headers: {
        'X-Master-Key': 'invalid_master_key',
      },
    });

    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.message).toBe("X-Master-Key is invalid or the bin doesn't belong to your account");

    await controller.deleteBin(binId);
  });

  test('return error when deleting an already deleted bin', async () => {
    const createResponse = await controller.createBin({
      name: 'Deleted twice',
    });

    const createData = await createResponse.json();
    const binId = createData.metadata.id;

    const firstDeleteResponse = await controller.deleteBin(binId);
    const firstDeleteData = await firstDeleteResponse.json();

    expect(firstDeleteResponse.status).toBe(200);
    expect(firstDeleteData.message).toBe('Bin deleted successfully');

    const repeatedDeleteResponse = await controller.deleteBin(binId);
    const repeatedDeleteData = await repeatedDeleteResponse.json();

    expect(repeatedDeleteResponse.status).toBe(404);
    expect(repeatedDeleteData.message).toBe("Bin not found or it doesn't belong to your account");
  });
});
