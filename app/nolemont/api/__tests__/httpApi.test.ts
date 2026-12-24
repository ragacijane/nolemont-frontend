import { AxiosError, AxiosResponse } from 'axios';
import { axiosInstance } from '@/app/backend.instance';
import { nolemontApi } from '@/app/nolemont/api';
import { makeItem } from '@/app/nolemont/testing/factories';

jest.mock('@/app/backend.instance', () => ({
  axiosInstance: { request: jest.fn(), defaults: { baseURL: '/api/v1' } },
}));

const request = axiosInstance.request as jest.Mock;
const fail = (status: number, data?: object) =>
  request.mockRejectedValue(
    new AxiosError('', '', undefined, undefined, {
      status,
      data,
    } as AxiosResponse)
  );

const article = {
  id: 'a1',
  code: 'AL-0001',
  name: 'Bušilica',
  serialTracked: true,
  unit: 'kom',
  brandId: 'b1',
  brandName: 'Makita',
  imagePath: '/images/a.jpg',
  imageFileId: null,
  stock: [{ locationId: 'l1', quantity: 1 }],
  serialNumbers: [],
};

describe('nolemontApi', () => {
  beforeEach(() => request.mockReset());

  it('maps an article and prefers the uploaded image', async () => {
    request.mockResolvedValue({ data: article });
    expect(await nolemontApi.inventory.get('a1')).toMatchObject({
      brand: 'Makita',
      imagePath: '/images/a.jpg',
      allocations: [{ locationId: 'l1', quantity: 1 }],
    });
    request.mockResolvedValue({ data: { ...article, imageFileId: 'f1' } });
    expect((await nolemontApi.inventory.get('a1')).imagePath).toBe(
      '/api/v1/files/f1'
    );
  });

  it('sends serial numbers only for tools that have them', async () => {
    request.mockResolvedValue({ data: article });
    const pieces = { serialNumbers: ['SN1'], quantity: 4 };
    const { id: _id, brand: _brand, allocations: _a, ...input } = makeItem();

    await nolemontApi.inventory.create({ ...input, ...pieces });
    expect(request.mock.calls[0][0].data).toMatchObject({
      serialNumbers: ['SN1'],
    });
    expect(request.mock.calls[0][0].data).not.toHaveProperty('quantity');

    await nolemontApi.inventory.create({
      ...input,
      ...pieces,
      serialTracked: false,
    });
    expect(request.mock.calls[1][0].data).toMatchObject({ quantity: 4 });
    expect(request.mock.calls[1][0].data).not.toHaveProperty('serialNumbers');
  });

  it('leaves out empty filters but keeps hasDeliveryNote=false', async () => {
    request.mockResolvedValue({ data: [] });
    await nolemontApi.transfers.list({
      search: '',
      locationId: 'All',
      hasDeliveryNote: false,
    });
    expect(request.mock.calls[0][0].params).toEqual({ hasDeliveryNote: false });
  });

  it('does not send the code when a catalog item is updated', async () => {
    request.mockResolvedValue({ data: { id: 'b1' } });
    await nolemontApi.brands.update('b1', {
      code: 'MAKITA',
      name: 'Makita',
      description: '',
    });
    expect(request.mock.calls[0][0].data).toEqual({
      name: 'Makita',
      description: '',
    });
  });

  it('shows the explanation from the backend', async () => {
    fail(409, {
      message: 'Radnja nije moguća.',
      errors: ['Gradilište je zatvoreno.'],
    });
    await expect(nolemontApi.locations.close('l1')).rejects.toThrow(
      'Gradilište je zatvoreno.'
    );
  });

  it('has a clear message when the backend gives no explanation', async () => {
    fail(403);
    await expect(nolemontApi.users.list()).rejects.toThrow(
      'Nemate dozvolu za ovu radnju.'
    );
    fail(500, { errors: ['Internal Server Error'] });
    await expect(nolemontApi.users.list()).rejects.toThrow(
      'Greška na serveru. Pokušajte ponovo.'
    );
    request.mockRejectedValue(new AxiosError('Network Error'));
    await expect(nolemontApi.users.list()).rejects.toThrow(
      'Server trenutno nije dostupan.'
    );
  });

  it('treats an already deleted record as deleted', async () => {
    fail(404);
    await expect(nolemontApi.locations.remove('l1')).resolves.toBeUndefined();
  });
});
