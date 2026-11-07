import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface UploadWishOptions {
  ownerFolder: string; // Tên user chủ cây (VD: 'alice' hoặc 'community')
  treeSlug: string;    // Slug của cây (VD: 'alice-noel')
  treeId?: string;
}

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private supabase: SupabaseClient | null = null;
  private bucketName: string;
  private localUploadDir: string;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;
    this.bucketName = process.env.SUPABASE_BUCKET || 'card_image';
    this.localUploadDir = path.resolve(process.cwd(), 'uploads', 'wishes');

    if (!fs.existsSync(this.localUploadDir)) {
      fs.mkdirSync(this.localUploadDir, { recursive: true });
    }

    if (supabaseUrl && supabaseKey) {
      try {
        this.supabase = createClient(supabaseUrl, supabaseKey, {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        });
        this.logger.log(`Initialized Supabase Storage with URL: ${supabaseUrl}, Bucket: ${this.bucketName}`);
      } catch (err: any) {
        this.logger.warn(`Failed to initialize Supabase client: ${err.message}. Using local storage fallback.`);
      }
    } else {
      this.logger.log('No SUPABASE_URL / SUPABASE_KEY provided. Using high-performance Local Storage Fallback.');
    }
  }

  get client(): SupabaseClient {
    if (!this.supabase) {
      throw new Error('Supabase client is not initialized. Please verify SUPABASE_URL and SUPABASE_KEY in .env.');
    }
    return this.supabase;
  }

  get users() {
    return this.client.from('users');
  }

  get trees() {
    return this.client.from('trees');
  }

  get wishes() {
    return this.client.from('wishes');
  }

  get notifications() {
    return this.client.from('notifications');
  }

  async onModuleInit() {
    if (this.supabase) {
      try {
        const { data: buckets, error } = await this.supabase.storage.listBuckets();
        if (error) {
          this.logger.warn(`Error listing buckets in Supabase: ${error.message}`);
        } else {
          const found = buckets?.some((b) => b.name === this.bucketName || b.id === this.bucketName);
          if (found) {
            this.logger.log(`✅ Supabase bucket "${this.bucketName}" is ready and connected.`);
          } else {
            this.logger.log(`Bucket "${this.bucketName}" not found. Attempting to create bucket...`);
            const { error: createErr } = await this.supabase.storage.createBucket(this.bucketName, {
              public: true,
              fileSizeLimit: 10485760, // 10MB
              allowedMimeTypes: ['image/*'],
            });
            if (createErr) {
              this.logger.warn(`Could not create bucket "${this.bucketName}": ${createErr.message}`);
            } else {
              this.logger.log(`✅ Successfully created public bucket "${this.bucketName}"`);
            }
          }
        }
      } catch (e: any) {
        this.logger.warn(`Failed to verify Supabase bucket: ${e.message}`);
      }
    }
  }

  /**
   * Tạo thư mục cho User khi tạo cây mới bằng cách upload file .keep.png marker (image/png vì bucket chỉ cho phép image/*)
   */
  async ensureUserTreeFolder(ownerFolder: string, treeSlug: string, treeTitle?: string): Promise<string> {
    const cleanOwner = (ownerFolder || 'community').replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const cleanSlug = (treeSlug || 'default').replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const markerPath = `users/${cleanOwner}/trees/${cleanSlug}/.keep.png`;

    // 1x1 transparent PNG
    const markerContent = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    );

    // 1. Supabase folder marker
    if (this.supabase) {
      try {
        const { error } = await this.supabase.storage
          .from(this.bucketName)
          .upload(markerPath, markerContent, {
            contentType: 'image/png',
            upsert: true,
          });

        if (!error) {
          this.logger.log(`📁 Initialized Supabase folder: ${markerPath}`);
        } else {
          this.logger.warn(`Failed to create Supabase marker: ${error.message}`);
        }
      } catch (err: any) {
        this.logger.warn(`Error creating Supabase folder marker: ${err.message}`);
      }
    }

    // 2. Local folder fallback
    const targetDir = path.resolve(this.localUploadDir, 'users', cleanOwner, 'trees', cleanSlug, 'wishes');
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    return markerPath;
  }

  /**
   * Upload ảnh thiệp chúc vào thư mục của User sở hữu cây
   * Bất kỳ ai (User khác, khách vãng lai) đều có thể ghi vào thư mục này
   */
  async uploadCardImage(base64DataUrl: string, options: UploadWishOptions | string): Promise<string> {
    if (!base64DataUrl || typeof base64DataUrl !== 'string') {
      return '';
    }

    // Support legacy string treeId argument
    const opts: UploadWishOptions =
      typeof options === 'string'
        ? { ownerFolder: 'community', treeSlug: options, treeId: options }
        : options;

    const cleanOwner = (opts.ownerFolder || 'community').replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const cleanSlug = (opts.treeSlug || opts.treeId || 'tree').replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();

    try {
      const match = base64DataUrl.match(/^data:image\/(png|jpeg|webp);base64,(.+)$/i);
      let buffer: Buffer;
      let extension = 'png';
      let contentType = 'image/png';

      if (match) {
        const mimeSubtype = match[1].toLowerCase();
        extension = mimeSubtype === 'jpeg' ? 'jpg' : mimeSubtype;
        contentType = `image/${mimeSubtype}`;
        buffer = Buffer.from(match[2], 'base64');
      } else {
        buffer = Buffer.from(base64DataUrl, 'base64');
      }

      // Kiểm tra magic bytes thực tế của file ảnh (PNG, JPEG, WebP)
      const isPng =
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47;
      const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
      const isWebp =
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP';

      if (!isPng && !isJpeg && !isWebp) {
        throw new Error('Invalid image magic bytes');
      }

      const fileId = uuidv4();
      // Đường dẫn có cấu trúc: users/{ownerFolder}/trees/{treeSlug}/wishes/{fileId}.png
      const relativePath = `users/${cleanOwner}/trees/${cleanSlug}/wishes/${fileId}.${extension}`;

      // 1. Try Supabase Storage upload
      if (this.supabase) {
        try {
          const { data, error } = await this.supabase.storage
            .from(this.bucketName)
            .upload(relativePath, buffer, {
              contentType,
              upsert: true,
            });

          if (!error && data) {
            const { data: publicUrlData } = this.supabase.storage
              .from(this.bucketName)
              .getPublicUrl(relativePath);

            if (publicUrlData?.publicUrl) {
              this.logger.log(`🌟 Uploaded wish image to user folder: ${publicUrlData.publicUrl}`);
              return publicUrlData.publicUrl;
            }
          } else {
            this.logger.warn(`Supabase upload failed: ${error?.message}. Falling back to local storage.`);
          }
        } catch (supaErr: any) {
          this.logger.warn(`Supabase upload error: ${supaErr.message}. Falling back to local storage.`);
        }
      }

      // 2. Local Fallback with same folder hierarchy
      const targetDir = path.resolve(this.localUploadDir, 'users', cleanOwner, 'trees', cleanSlug, 'wishes');
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      const localFilePath = path.resolve(targetDir, `${fileId}.${extension}`);
      fs.writeFileSync(localFilePath, buffer);

      const localUrl = `/uploads/wishes/users/${cleanOwner}/trees/${cleanSlug}/wishes/${fileId}.${extension}`;
      this.logger.log(`Saved wish image locally: ${localUrl}`);
      return localUrl;
    } catch (err: any) {
      this.logger.error(`Failed to process and upload card image: ${err.message}`);
      return '';
    }
  }

  /**
   * Xóa ảnh thiệp trên ổ đĩa cục bộ hoặc Supabase Storage khi rollback lỗi DB hoặc khi xóa lời chúc
   */
  async deleteCardImage(cardImageUrl?: string): Promise<void> {
    if (!cardImageUrl || typeof cardImageUrl !== 'string') return;

    if (cardImageUrl.startsWith('/uploads/wishes/')) {
      const rel = cardImageUrl.replace(/^\/uploads\/wishes\//, '');
      const resolved = path.resolve(this.localUploadDir, rel);
      if (resolved.startsWith(this.localUploadDir) && fs.existsSync(resolved)) {
        try {
          fs.unlinkSync(resolved);
        } catch {}
      }
      return;
    }

    if (this.supabase) {
      const marker = `/storage/v1/object/public/${this.bucketName}/`;
      const idx = cardImageUrl.indexOf(marker);
      if (idx !== -1) {
        const storagePath = cardImageUrl.slice(idx + marker.length);
        if (storagePath) {
          try {
            await this.supabase.storage.from(this.bucketName).remove([storagePath]);
          } catch {}
        }
      }
    }
  }

  /**
   * Liệt kê danh sách file trong thư mục của cây (dùng cho debug & verify)
   */
  async listUserTreeFiles(ownerFolder: string, treeSlug: string) {
    if (!this.supabase) return [];
    const cleanOwner = (ownerFolder || 'community').replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const cleanSlug = (treeSlug || 'default').replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const folderPath = `users/${cleanOwner}/trees/${cleanSlug}/wishes`;

    const { data, error } = await this.supabase.storage.from(this.bucketName).list(folderPath);
    if (error) {
      this.logger.warn(`Failed to list files in ${folderPath}: ${error.message}`);
      return [];
    }
    return data || [];
  }
}
