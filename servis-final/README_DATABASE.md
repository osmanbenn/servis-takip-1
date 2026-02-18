# Veri Tabanı Bağlantı Rehberi

Bu proje, verileri kalıcı olarak saklamak için **PostgreSQL** veri tabanına hazır hale getirilmiştir.

## 1. Ücretsiz Veri Tabanı Oluşturma
Sağlam ve ücretsiz bir veri tabanı için **[Neon.tech](https://neon.tech)** kullanmanızı öneririm:
1. Neon.tech adresine gidin ve ücretsiz bir hesap oluşturun.
2. Yeni bir proje oluşturun.
3. Size verilen `DATABASE_URL` (bağlantı dizesi) kopyalayın.

## 2. Bağlantıyı Yapılandırma
Projenin ana dizininde bir `.env` dosyası oluşturun ve kopyaladığınız adresi ekleyin:
```env
DATABASE_URL=postgresql://kullanici:sifre@proje-id.neon.tech/neondb?sslmode=require
```

## 3. Veri Tabanı Şemasını Oluşturma
Veri tabanı tablolarını oluşturmak için şu komutu çalıştırın:
```bash
npm run db:push
```

## 4. Yapılan Değişiklikler
- **server/db.ts**: Veri tabanı istemcisi oluşturuldu.
- **server/storage.ts**: Verileri PostgreSQL'e kaydedecek yapı kuruldu.
- **server/routes.ts**: Veri tabanı işlemlerini dışarı açan API rotaları eklendi.
- **shared/schema.ts**: Müşteri, Servis Kaydı ve Stok tabloları tanımlandı.

## 5. İstemci Tarafı (Frontend) Notu
Şu anda frontend hala `localStorage` kullanmaktadır. Veri tabanına tam geçiş için `client/src/lib/store.ts` dosyasındaki fonksiyonları hazırladığım API rotalarına (`/api/...`) bağlamanız yeterlidir.
