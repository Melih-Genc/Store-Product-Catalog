# Mağaza Ürün Kataloğu

Müşterilerin ürünleri inceleyebildiği, arayabildiği ve kategoriye göre filtreleyebildiği bir web kataloğu. Yönetim arayüzünde ürünler, kategoriler ve ürün görselleri için ayrı ekranlar bulunur.

| Dizin | İçerik |
| --- | --- |
| [frontend/](frontend/) | React ve React Router tabanlı müşteri ve yönetim arayüzleri. |
| [backend/](backend/) | Express API, MongoDB bağlantısı ve görsel yükleme işlemleri. |

## Yerelde çalıştırma

Node.js 18+, npm ve geliştirme amaçlı bir MongoDB örneği gerekir.

1. `backend/.env.example` dosyasını `backend/.env` olarak kopyalayın. `MONGODB_URI` ile geliştirme veritabanını tanımlayın. Yöneticiye giriş açmak için `ADMIN_USERNAME`, en az 16 karakterli benzersiz `ADMIN_PASSWORD` ve ondan farklı, rastgele en az 32 baytlık `JWT_SECRET` ayarlayın. `demo-admin` yalnızca örnek kullanıcı adıdır; örnek dosyada geçerli parola veya anahtar yoktur. Bu değerler ayarlanmadan yönetici girişi kapalı kalır. Gerçek değerleri Git’e eklemeyin.
2. İlk terminalde API’yi başlatın:

   ~~~bash
   cd backend
   npm ci
   node server.js
   ~~~

3. İkinci terminalde arayüzü başlatın:

   ~~~bash
   cd frontend
   npm ci
   npm start
   ~~~

Arayüz <http://localhost:3000> adresindedir. API’nin varsayılan portu `5000`’dir; durum denetimi için <http://localhost:5000/api/health> adresini kullanın.

## Dağıtım notu

Canlı ortamda bu değişkenleri barındırma hizmetinin gizli ayarlarına ekleyin. Daha önce depoda yer alan giriş bilgilerini ve anahtarları tekrar kullanmayın. JWT anahtarını değiştirmek mevcut oturumları sonlandırır. Görseller sunucu dosya sistemine yazılır; geçici dosya sistemi kullanan ortamlarda kalıcı depolama gerekir.
