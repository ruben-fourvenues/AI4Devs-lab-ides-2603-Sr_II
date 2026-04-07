import request from 'supertest';
import { app } from '../index';
import { prisma } from '../prisma';

function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

function candidateFields(email: string) {
  return {
    firstName: 'Ada',
    lastName: 'Lovelace',
    email,
    phone: '+34123456789',
    address: 'Calle 1',
    education: 'Self-taught',
    workExperience: 'Analytical engines',
  };
}

afterAll(async () => {
  await prisma.$disconnect();
});

describe('GET /', () => {
  it('responds with welcome text', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
    expect(response.text).toBe('Hola LTI!');
  });
});

describe('POST /api/candidates', () => {
  it('creates a candidate without CV and returns 201', async () => {
    const fields = candidateFields(uniqueEmail('no-cv'));
    const res = await request(app)
      .post('/api/candidates')
      .field('firstName', fields.firstName)
      .field('lastName', fields.lastName)
      .field('email', fields.email)
      .field('phone', fields.phone)
      .field('address', fields.address)
      .field('education', fields.education)
      .field('workExperience', fields.workExperience);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      firstName: fields.firstName,
      email: fields.email,
    });
    expect(res.body.cv).toBeNull();
    expect(res.body.id).toBeGreaterThan(0);
  });

  it('returns 409 when email already exists', async () => {
    const email = uniqueEmail('dup');
    const fields = candidateFields(email);
    const first = await request(app)
      .post('/api/candidates')
      .field('firstName', fields.firstName)
      .field('lastName', fields.lastName)
      .field('email', fields.email)
      .field('phone', fields.phone)
      .field('address', fields.address)
      .field('education', fields.education)
      .field('workExperience', fields.workExperience);
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/candidates')
      .field('firstName', fields.firstName)
      .field('lastName', fields.lastName)
      .field('email', fields.email)
      .field('phone', fields.phone)
      .field('address', fields.address)
      .field('education', fields.education)
      .field('workExperience', fields.workExperience);

    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('CONFLICT');
  });

  it('returns 400 for invalid email', async () => {
    const fields = candidateFields('not-an-email');
    const res = await request(app)
      .post('/api/candidates')
      .field('firstName', fields.firstName)
      .field('lastName', fields.lastName)
      .field('email', fields.email)
      .field('phone', fields.phone)
      .field('address', fields.address)
      .field('education', fields.education)
      .field('workExperience', fields.workExperience);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('accepts a PDF attachment and exposes safe CV metadata', async () => {
    const fields = candidateFields(uniqueEmail('with-pdf'));
    const pdfBytes = Buffer.from('%PDF-1.4 test');
    const res = await request(app)
      .post('/api/candidates')
      .field('firstName', fields.firstName)
      .field('lastName', fields.lastName)
      .field('email', fields.email)
      .field('phone', fields.phone)
      .field('address', fields.address)
      .field('education', fields.education)
      .field('workExperience', fields.workExperience)
      .attach('cv', pdfBytes, 'resume.pdf');

    expect(res.status).toBe(201);
    expect(res.body.cv).toMatchObject({
      mimeType: 'application/pdf',
      originalFileName: 'resume.pdf',
    });
    expect(res.body.cv.sizeBytes).toBeGreaterThan(0);
    expect(res.body).not.toHaveProperty('cvStoredFileName');
  });

  it('returns 415 for disallowed file type', async () => {
    const fields = candidateFields(uniqueEmail('bad-file'));
    const res = await request(app)
      .post('/api/candidates')
      .field('firstName', fields.firstName)
      .field('lastName', fields.lastName)
      .field('email', fields.email)
      .field('phone', fields.phone)
      .field('address', fields.address)
      .field('education', fields.education)
      .field('workExperience', fields.workExperience)
      .attach('cv', Buffer.from('exe'), 'malware.exe');

    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
  });
});

describe('GET /api/candidates', () => {
  it('returns an array including created candidates', async () => {
    const email = uniqueEmail('list');
    const fields = candidateFields(email);
    const created = await request(app)
      .post('/api/candidates')
      .field('firstName', fields.firstName)
      .field('lastName', fields.lastName)
      .field('email', fields.email)
      .field('phone', fields.phone)
      .field('address', fields.address)
      .field('education', fields.education)
      .field('workExperience', fields.workExperience);
    expect(created.status).toBe(201);

    const res = await request(app).get('/api/candidates');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    const found = res.body.find((c: { email: string }) => c.email === email);
    expect(found).toBeDefined();
  });
});

describe('GET /api/candidates/:id', () => {
  it('returns 404 for unknown id', async () => {
    const res = await request(app).get('/api/candidates/999999999');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 400 for invalid id', async () => {
    const res = await request(app).get('/api/candidates/not-a-number');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns a single candidate by id', async () => {
    const email = uniqueEmail('by-id');
    const fields = candidateFields(email);
    const created = await request(app)
      .post('/api/candidates')
      .field('firstName', fields.firstName)
      .field('lastName', fields.lastName)
      .field('email', fields.email)
      .field('phone', fields.phone)
      .field('address', fields.address)
      .field('education', fields.education)
      .field('workExperience', fields.workExperience);
    const id = created.body.id;

    const res = await request(app).get(`/api/candidates/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(email);
  });
});
