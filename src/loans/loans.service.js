import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

function formatDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
  constructor(loansRepository, booksRepository) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
  }

  toResponse(loan) {
    return {
      id: loan.id,
      book_id: loan.book_id,
      user_id: loan.user_id,
      tanggal_pinjam: formatDateValue(loan.tanggal_pinjam),
      tanggal_kembali: formatDateValue(loan.tanggal_kembali),
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book
        ? {
            id: loan.book.id,
            judul: loan.book.judul,
            penulis: loan.book.penulis,
            penerbit: loan.book.penerbit,
            tahun_terbit: loan.book.tahun_terbit,
            stok: loan.book.stok,
            cover: loan.book.cover,
            created_at: loan.book.created_at,
            updated_at: loan.book.updated_at,
          }
        : null,
      user: loan.user
        ? {
            id: loan.user.id,
            name: loan.user.name,
            email: loan.user.email,
            created_at: loan.user.created_at,
            updated_at: loan.user.updated_at,
          }
        : null,
    };
  }

  async findEntity(id) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true, user: true },
    });
    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');
    return loan;
  }

  async findOwnedLoan(id, userId, actionText) {
    const loan = await this.findEntity(id);
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException(
        `Forbidden. Pengguna hanya boleh ${actionText} peminjaman miliknya sendiri.`,
      );
    }
    return loan;
  }

  async ensureBookExists(bookId) {
    const book = await this.booksRepository.findOne({
      where: { id: Number(bookId) },
    });
    if (!book) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: { book_id: ['Buku tidak ditemukan'] },
      });
    }
  }

  ensureDateOrder(tanggalPinjam, tanggalKembali) {
    if (tanggalKembali && tanggalPinjam && tanggalKembali < tanggalPinjam) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: {
          tanggal_kembali: [
            'Tanggal kembali harus setelah atau sama dengan tanggal pinjam',
          ],
        },
      });
    }
  }

  async findAll() {
    const loans = await this.loansRepository.find({
      relations: { book: true, user: true },
      order: { created_at: 'DESC' },
    });
    return {
      status: 'success',
      data: loans.map((loan) => this.toResponse(loan)),
    };
  }

  async findOne(id) {
    const loan = await this.findEntity(id);
    return {
      status: 'success',
      data: this.toResponse(loan),
    };
  }

  async create(data, userId) {
    await this.ensureBookExists(data.book_id);
    const tanggalKembali = data.tanggal_kembali || null;
    this.ensureDateOrder(data.tanggal_pinjam, tanggalKembali);

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        book_id: Number(data.book_id),
        user_id: Number(userId),
        tanggal_pinjam: data.tanggal_pinjam,
        tanggal_kembali: tanggalKembali,
        status: data.status || 'Dipinjam',
      }),
    );

    const saved = await this.findEntity(loan.id);
    return {
      status: 'success',
      message: 'Peminjaman berhasil dicatat',
      data: this.toResponse(saved),
    };
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId, 'mengubah');

    if (data.book_id !== undefined) {
      await this.ensureBookExists(data.book_id);
      loan.book_id = Number(data.book_id);
    }

    const nextTanggalPinjam =
      data.tanggal_pinjam !== undefined
        ? data.tanggal_pinjam
        : formatDateValue(loan.tanggal_pinjam);

    const nextTanggalKembali =
      data.tanggal_kembali !== undefined
        ? data.tanggal_kembali || null
        : formatDateValue(loan.tanggal_kembali);

    this.ensureDateOrder(nextTanggalPinjam, nextTanggalKembali);

    loan.tanggal_pinjam = nextTanggalPinjam;
    loan.tanggal_kembali = nextTanggalKembali;

    if (data.status !== undefined) {
      loan.status = data.status;
    }

    await this.loansRepository.save(loan);
    const updated = await this.findEntity(loan.id);

    return {
      status: 'success',
      message: 'Peminjaman berhasil diperbarui',
      data: this.toResponse(updated),
    };
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId, 'menghapus');
    await this.loansRepository.remove(loan);
    return {
      status: 'success',
      message: 'Peminjaman berhasil dihapus',
    };
  }
}
