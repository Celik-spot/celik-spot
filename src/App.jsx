import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  Sun,
  Moon,
  Heart,
  ShoppingBag,
  User,
  Phone,
  MapPin,
  Bot,
  X,
  Trash2,
  Edit3,
  Shield,
  Download,
  Upload,
  ArrowLeft,
  Send,
  Tag,
  ExternalLink,
  LogOut,
  FileKey,
} from 'lucide-react';

// ============================================================================
// 1. КОНСТАНТЫ, КЛЮЧИ ДОСТУПА И НАЧАЛЬНЫЕ ДАННЫЕ (СТРОГО БЕЗ ТОВАРОВ)
// ============================================================================

const STORAGE_KEYS = {
  LANG: 'celik_spot_lang_v1',
  THEME: 'celik_spot_theme_v1',
  CATEGORIES: 'celik_spot_categories_v1',
  PRODUCTS: 'celik_spot_products_v1',
  PROMOS: 'celik_spot_promos_v1',
  CONTACTS: 'celik_spot_contacts_v1',
  FAVORITES: 'celik_spot_favorites_v1',
  CART: 'celik_spot_cart_v1',
  ORDERS: 'celik_spot_orders_v1',
  USER_PROFILE: 'celik_spot_profile_v1',
  SECURITY: 'celik_spot_security_v1',
};

const DEFAULT_ACCESS_KEY = 'CS-TR-34-8891-SPOT-KEY';
const DEFAULT_ADMIN_PIN = '342686';

// 10 стартовых категорий (без демонстрационных товаров)
const INITIAL_CATEGORIES = [
  {
    id: 'dolaplar',
    slug: 'dolaplar',
    icon: 'wardrobe',
    order: 1,
    active: true,
    names: {
      tr: 'Dolaplar',
      ru: 'Шкафы',
      en: 'Wardrobes',
    },
  },
  {
    id: 'tv-uniteleri',
    slug: 'tv-uniteleri',
    icon: 'tvstand',
    order: 2,
    active: true,
    names: {
      tr: 'TV Üniteleri',
      ru: 'ТВ тумбы',
      en: 'TV Stands',
    },
  },
  {
    id: 'komodinler',
    slug: 'komodinler',
    icon: 'nightstand',
    order: 3,
    active: true,
    names: {
      tr: 'Komodinler',
      ru: 'Прикроватные тумбы',
      en: 'Nightstands',
    },
  },
  {
    id: 'koltuklar',
    slug: 'koltuklar',
    icon: 'sofa',
    order: 4,
    active: true,
    names: {
      tr: 'Koltuklar ve Kanepeler',
      ru: 'Диваны',
      en: 'Sofas',
    },
  },
  {
    id: 'yataklar',
    slug: 'yataklar',
    icon: 'bed',
    order: 5,
    active: true,
    names: {
      tr: 'Yataklar',
      ru: 'Кровати',
      en: 'Beds',
    },
  },
  {
    id: 'buzdolaplari',
    slug: 'buzdolaplari',
    icon: 'fridge_freezer',
    order: 6,
    active: true,
    names: {
      tr: 'Buzdolabı / Derin Dondurucu',
      ru: 'Холодильники / Морозильники',
      en: 'Fridge / Freezer',
    },
  },
  {
    id: 'camasir-makineleri',
    slug: 'camasir-makineleri',
    icon: 'washer',
    order: 7,
    active: true,
    names: {
      tr: 'Çamaşır Makineleri',
      ru: 'Стиральные машины',
      en: 'Washing Machines',
    },
  },
  {
    id: 'televizyonlar',
    slug: 'televizyonlar',
    icon: 'tv',
    order: 8,
    active: true,
    names: {
      tr: 'Televizyonlar',
      ru: 'Телевизоры',
      en: 'Televisions',
    },
  },
  {
    id: 'sandalyeler',
    slug: 'sandalyeler',
    icon: 'chair_bench',
    order: 9,
    active: true,
    names: {
      tr: 'Sandalyeler ve Banklar',
      ru: 'Стулья и скамьи',
      en: 'Chairs & Benches',
    },
  },
  {
    id: 'ocaklar-ve-firinlar',
    slug: 'ocaklar-ve-firinlar',
    icon: 'cooktop_oven',
    order: 10,
    active: true,
    names: {
      tr: 'Ocaklar ve Fırınlar',
      ru: 'Газовые панели и духовки',
      en: 'Cooktops & Ovens',
    },
  },
];

// Начальные контакты магазина (без подписей мессенджеров у телефонов)
const INITIAL_CONTACTS = {
  phone1: '0552 255 26 86',
  phone2: '0555 001 25 34',
  address: 'Dizdariye Mah. Mimarsinan Cad. Yeni Mahalle Sk. No: 3/A B.Çekmece / İST.',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=Dizdariye+Mah.+Mimarsinan+Cad.+Yeni+Mahalle+Sk.+No:+3/A+Büyükçekmece+İstanbul',
};

// ============================================================================
// 2. СЛОВАРЬ ПЕРЕВОДОВ (TR / RU / EN)
// ============================================================================

const TRANSLATIONS = {
  tr: {
    selectLanguageTitle: 'Dil Seçin / Выберите язык / Select Language',
    selectLanguageSubtitle: 'Devam etmek için tercih ettiğiniz dili seçin',
    searchPlaceholder: 'Ürün ara...',
    backToCategories: 'Kategorilere Dön',
    emptyCategory: 'Bu kategoride şu anda ürün bulunmamaktadır',
    emptySearch: 'Aramanızla eşleşen ürün bulunamadı',
    favorites: 'Favoriler',
    cart: 'Sepet',
    account: 'Hesabım',
    emptyFavorites: 'Favori listeniz henüz boş',
    emptyCart: 'Sepetiniz henüz boş',
    addToCart: 'Sepete Ekle',
    inCart: 'Sepette',
    remove: 'Kaldır',
    total: 'Toplam',
    currency: '₺',
    checkoutTitle: 'Sipariş / Talep Oluştur',
    customerName: 'Adınız Soyadınız',
    customerPhone: 'Telefon Numaranız',
    customerNote: 'Not (Teslimat adresi vb.)',
    submitOrder: 'Talebi Gönder',
    orderSuccess: 'Talebiniz alındı! En kısa sürede sizinle iletişime geçeceğiz.',
    profileTitle: 'Kullanıcı Profili',
    languageSetting: 'Arayüz Dili',
    saveProfile: 'Kaydet',
    profileSaved: 'Ayarlar kaydedildi',
    orderHistory: 'Talep Geçmişi',
    noOrders: 'Henüz sipariş talebiniz bulunmuyor',
    aiAssistantTitle: 'Çelik Spot AI Danışman',
    aiAssistantSubtitle: 'Mobilya ve beyaz eşya asistanı',
    aiWelcome:
      'Merhaba! Ben Çelik Spot AI asistanıyım. Katalogdaki ürünler, ölçüler ve stok durumu hakkında sorularınızı yanıtlamaya hazırım.',
    aiPlaceholder: 'Mesajınızı yazın...',
    aiEmptyCatalogHint:
      'Şu anda mağaza kataloğuna henüz ürün eklenmedi. Mağazamızı arayarak doğrudan bilgi alabilirsiniz: 0552 255 26 86.',
    aiFoundProducts: 'Katalogda eşleşen ürünler bulundu:',
    notFoundTitle: '404',
    notFoundText: 'Sayfa bulunamadı',
    notFoundBack: 'Ana Sayfaya Dön',
    staffGateTitle: 'Personel Erişim Doğrulaması',
    staffGateSubtitle: 'Yetkili iş istasyonu ve anahtar dosyası doğrulaması gereklidir',
    detectIpBtn: 'Mevcut IP’yi Algıla / Eşitle',
    passFileLabel: 'Geçiş Dosyası (staff-pass.key) veya Erişim Kodu',
    adminPinLabel: 'Yönetici PIN Kodu',
    verifyAccessBtn: 'Erişimi Doğrula',
    accessDeniedMsg: 'Erişim reddedildi: anahtar dosyası, PIN veya erişim koşulu eşleşmiyor.',
    deviceRevokedMsg: 'Bu cihazın erişim yetkisi iptal edilmiştir (is_revoked = true).',
    exitAdmin: 'Vitrine Dön',
    tabProducts: 'Ürünler',
    tabCategories: 'Kategoriler',
    tabPromos: 'Kampanyalar',
    tabContacts: 'İletişim',
    tabSecurity: 'Güvenlik ve Anahtar',
    addProduct: 'Yeni Ürün Ekle',
    editProduct: 'Ürünü Düzenle',
    productCategory: 'Kategori',
    productPhoto: 'Ana Fotoğraf (Dosya Yükle veya URL)',
    productNameTr: 'Ürün Adı (TR)',
    productNameRu: 'Ürün Adı (RU)',
    productNameEn: 'Ürün Adı (EN)',
    productPrice: 'Fiyat (₺)',
    productAiSpecs: 'AI Teknik Özellikler / Notlar (Vitrinde gizli)',
    productPublished: 'Yayında',
    productHidden: 'Gizli',
    save: 'Kaydet',
    cancel: 'İptal',
    delete: 'Sil',
    addCategory: 'Yeni Kategori Ekle',
    categoryIcon: 'Vektör İkon',
    categoryOrder: 'Sıralama',
    categoryDeleteWarn: 'Bu kategoride ürünler bulunuyor! Silmek istediğinizden emin misiniz?',
    addPromo: 'Yeni Kampanya',
    promoTitleTr: 'Kampanya Başlığı (TR)',
    promoTitleRu: 'Kampanya Başlığı (RU)',
    promoTitleEn: 'Kampanya Başlığı (EN)',
    promoDiscount: 'İndirim / Etiket (örn. %15 İndirim)',
    promoActive: 'Aktif',
    contactsUpdated: 'İletişim bilgileri güncellendi',
    downloadKeyFile: 'staff-pass.key Dosyasını İndir',
    revokeDevice: 'Cihaz Erişimini İptal Et',
    restoreDevice: 'Cihaz Erişimini Etkinleştir',
  },
  ru: {
    selectLanguageTitle: 'Выберите язык / Dil Seçin / Select Language',
    selectLanguageSubtitle: 'Выберите предпочитаемый язык для продолжения',
    searchPlaceholder: 'Поиск товаров...',
    backToCategories: 'К категориям',
    emptyCategory: 'Товары в данной категории временно отсутствуют',
    emptySearch: 'По вашему запросу ничего не найдено',
    favorites: 'Избранное',
    cart: 'Корзина',
    account: 'Личный кабинет',
    emptyFavorites: 'В избранном пока пусто',
    emptyCart: 'Ваша корзина пока пуста',
    addToCart: 'В корзину',
    inCart: 'В корзине',
    remove: 'Удалить',
    total: 'Итого',
    currency: '₺',
    checkoutTitle: 'Оформление заявки',
    customerName: 'Ваше имя',
    customerPhone: 'Номер телефона',
    customerNote: 'Комментарий (район доставки и т.д.)',
    submitOrder: 'Отправить заявку',
    orderSuccess: 'Заявка принята! Мы свяжемся с вами в ближайшее время.',
    profileTitle: 'Личный кабинет',
    languageSetting: 'Язык интерфейса',
    saveProfile: 'Сохранить',
    profileSaved: 'Настройки сохранены',
    orderHistory: 'История заявок',
    noOrders: 'У вас пока нет оформленных заявок',
    aiAssistantTitle: 'ИИ-консультант Çelik Spot',
    aiAssistantSubtitle: 'Подбор мебели и бытовой техники',
    aiWelcome:
      'Здравствуйте! Я ИИ-консультант магазина Çelik Spot. Помогу подобрать мебель или бытовую технику, подскажу габариты и наличие.',
    aiPlaceholder: 'Введите ваш вопрос...',
    aiEmptyCatalogHint:
      'В данный момент каталог ещё наполняется товарами. Вы можете позвонить нам для уточнения наличия в зале: 0552 255 26 86.',
    aiFoundProducts: 'Найдены подходящие позиции в каталоге:',
    notFoundTitle: '404',
    notFoundText: 'Страница не найдена',
    notFoundBack: 'На главную',
    staffGateTitle: 'Проверка доступа персонала',
    staffGateSubtitle: 'Требуется авторизация рабочего места и файл-пропуск',
    detectIpBtn: 'Определить / Привязать текущий IP',
    passFileLabel: 'Файл-пропуск (staff-pass.key) или секретный ключ',
    adminPinLabel: 'PIN-код администратора',
    verifyAccessBtn: 'Войти в рабочую панель',
    accessDeniedMsg: 'Доступ запрещён: неверный ключ пропуска, PIN или условие доступа.',
    deviceRevokedMsg: 'Доступ данного устройства отозван (is_revoked = true).',
    exitAdmin: 'На витрину',
    tabProducts: 'Товары',
    tabCategories: 'Категории',
    tabPromos: 'Акции',
    tabContacts: 'Контакты',
    tabSecurity: 'Безопасность и пропуск',
    addProduct: 'Добавить товар',
    editProduct: 'Редактировать товар',
    productCategory: 'Категория',
    productPhoto: 'Главное фото (загрузить файл или ссылка)',
    productNameTr: 'Название (TR)',
    productNameRu: 'Название (RU)',
    productNameEn: 'Название (EN)',
    productPrice: 'Цена (₺)',
    productAiSpecs: 'Характеристики для ИИ-менеджера (скрыты на витрине)',
    productPublished: 'Опубликован',
    productHidden: 'Скрыт',
    save: 'Сохранить',
    cancel: 'Отмена',
    delete: 'Удалить',
    addCategory: 'Добавить категорию',
    categoryIcon: 'Векторная иконка',
    categoryOrder: 'Порядок сортировки',
    categoryDeleteWarn: 'В этой категории есть товары! Вы уверены, что хотите удалить её?',
    addPromo: 'Добавить акцию',
    promoTitleTr: 'Заголовок акции (TR)',
    promoTitleRu: 'Заголовок акции (RU)',
    promoTitleEn: 'Заголовок акции (EN)',
    promoDiscount: 'Бейдж / Скидка (напр. -15%)',
    promoActive: 'Активна',
    contactsUpdated: 'Контактные данные обновлены',
    downloadKeyFile: 'Скачать файл staff-pass.key',
    revokeDevice: 'Отозвать доступ устройства',
    restoreDevice: 'Восстановить доступ устройства',
  },
  en: {
    selectLanguageTitle: 'Select Language / Dil Seçin / Выберите язык',
    selectLanguageSubtitle: 'Choose your preferred language to continue',
    searchPlaceholder: 'Search products...',
    backToCategories: 'Back to Categories',
    emptyCategory: 'There are currently no products in this category',
    emptySearch: 'No products matched your search',
    favorites: 'Favorites',
    cart: 'Cart',
    account: 'Account',
    emptyFavorites: 'Your favorites list is empty',
    emptyCart: 'Your cart is empty',
    addToCart: 'Add to Cart',
    inCart: 'In Cart',
    remove: 'Remove',
    total: 'Total',
    currency: '₺',
    checkoutTitle: 'Submit Inquiry / Order',
    customerName: 'Full Name',
    customerPhone: 'Phone Number',
    customerNote: 'Note (Delivery area, etc.)',
    submitOrder: 'Send Request',
    orderSuccess: 'Request received! We will contact you shortly.',
    profileTitle: 'User Profile',
    languageSetting: 'Interface Language',
    saveProfile: 'Save',
    profileSaved: 'Settings saved',
    orderHistory: 'Request History',
    noOrders: 'No requests submitted yet',
    aiAssistantTitle: 'Çelik Spot AI Consultant',
    aiAssistantSubtitle: 'Furniture & Appliances Assistant',
    aiWelcome:
      'Hello! I am the Çelik Spot AI assistant. Ask me anything about our furniture, home appliances, dimensions, and availability.',
    aiPlaceholder: 'Type your message...',
    aiEmptyCatalogHint:
      'Our online catalog is currently being updated with new arrivals. Feel free to call us for showroom stock: 0552 255 26 86.',
    aiFoundProducts: 'Matching items found in catalog:',
    notFoundTitle: '404',
    notFoundText: 'Page Not Found',
    notFoundBack: 'Back to Home',
    staffGateTitle: 'Staff Access Verification',
    staffGateSubtitle: 'Authorized workstation and key file verification required',
    detectIpBtn: 'Detect / Bind Current IP',
    passFileLabel: 'Pass File (staff-pass.key) or Secret Key',
    adminPinLabel: 'Administrator PIN',
    verifyAccessBtn: 'Verify Access',
    accessDeniedMsg: 'Access denied: key file, PIN, or access condition mismatch.',
    deviceRevokedMsg: 'Access for this device has been revoked (is_revoked = true).',
    exitAdmin: 'Back to Storefront',
    tabProducts: 'Products',
    tabCategories: 'Categories',
    tabPromos: 'Promotions',
    tabContacts: 'Contacts',
    tabSecurity: 'Security & Key',
    addProduct: 'Add Product',
    editProduct: 'Edit Product',
    productCategory: 'Category',
    productPhoto: 'Main Photo (Upload File or URL)',
    productNameTr: 'Product Name (TR)',
    productNameRu: 'Product Name (RU)',
    productNameEn: 'Product Name (EN)',
    productPrice: 'Price (₺)',
    productAiSpecs: 'AI Specs / Hidden Notes (Hidden on storefront)',
    productPublished: 'Published',
    productHidden: 'Hidden',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    addCategory: 'Add Category',
    categoryIcon: 'Vector Icon',
    categoryOrder: 'Sort Order',
    categoryDeleteWarn: 'This category contains products! Are you sure you want to delete it?',
    addPromo: 'Add Promotion',
    promoTitleTr: 'Promotion Title (TR)',
    promoTitleRu: 'Promotion Title (RU)',
    promoTitleEn: 'Promotion Title (EN)',
    promoDiscount: 'Discount Badge (e.g. 15% OFF)',
    promoActive: 'Active',
    contactsUpdated: 'Contact details updated',
    downloadKeyFile: 'Download staff-pass.key',
    revokeDevice: 'Revoke Device Access',
    restoreDevice: 'Restore Device Access',
  },
};

// ============================================================================
// 3. СТРОГИЕ МИНИМАЛИСТИЧНЫЕ ВЕКТОРНЫЕ SVG-ИКОНКИ ДЛЯ ВСЕХ 10 КАТЕГОРИЙ
// ============================================================================

const CategoryVectorIcon = ({ name, className = 'w-11 h-11' }) => {
  const strokeProps = {
    stroke: 'currentColor',
    strokeWidth: '1.6',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  };

  switch (name) {
    case 'wardrobe':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="10" y="5" width="28" height="36" rx="1.5" {...strokeProps} />
          <line x1="24" y1="5" x2="24" y2="41" {...strokeProps} />
          <line x1="20" y1="20" x2="20" y2="26" {...strokeProps} />
          <line x1="28" y1="20" x2="28" y2="26" {...strokeProps} />
          <line x1="14" y1="41" x2="14" y2="44" {...strokeProps} />
          <line x1="34" y1="41" x2="34" y2="44" {...strokeProps} />
        </svg>
      );

    case 'tvstand':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="5" y="23" width="38" height="13" rx="1.5" {...strokeProps} />
          <line x1="18" y1="23" x2="18" y2="36" {...strokeProps} />
          <line x1="30" y1="23" x2="30" y2="36" {...strokeProps} />
          <line x1="18" y1="29.5" x2="30" y2="29.5" {...strokeProps} />
          <circle cx="11.5" cy="29.5" r="0.8" fill="currentColor" />
          <circle cx="36.5" cy="29.5" r="0.8" fill="currentColor" />
          <line x1="9" y1="36" x2="8" y2="41" {...strokeProps} />
          <line x1="39" y1="36" x2="40" y2="41" {...strokeProps} />
          <rect x="14" y="10" width="20" height="10" rx="1" {...strokeProps} strokeDasharray="2 2" />
        </svg>
      );

    case 'nightstand':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="12" y="12" width="24" height="26" rx="1.5" {...strokeProps} />
          <line x1="12" y1="25" x2="36" y2="25" {...strokeProps} />
          <line x1="21" y1="18.5" x2="27" y2="18.5" {...strokeProps} />
          <line x1="21" y1="31.5" x2="27" y2="31.5" {...strokeProps} />
          <line x1="15" y1="38" x2="15" y2="42" {...strokeProps} />
          <line x1="33" y1="38" x2="33" y2="42" {...strokeProps} />
        </svg>
      );

    case 'sofa':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M9 22V15C9 13.3 10.3 12 12 12H36C37.7 12 39 13.3 39 15V22" {...strokeProps} />
          <rect x="5" y="22" width="5" height="13" rx="1.5" {...strokeProps} />
          <rect x="38" y="22" width="5" height="13" rx="1.5" {...strokeProps} />
          <rect x="10" y="27" width="28" height="8" {...strokeProps} />
          <line x1="24" y1="12" x2="24" y2="27" {...strokeProps} />
          <line x1="9" y1="35" x2="9" y2="39" {...strokeProps} />
          <line x1="39" y1="35" x2="39" y2="39" {...strokeProps} />
        </svg>
      );

    case 'bed':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M8 25V13C8 11.9 8.9 11 10 11H38C39.1 11 40 11.9 40 13V25" {...strokeProps} />
          <rect x="12" y="17" width="10" height="5" rx="1" {...strokeProps} />
          <rect x="26" y="17" width="10" height="5" rx="1" {...strokeProps} />
          <rect x="6" y="25" width="36" height="10" rx="1.5" {...strokeProps} />
          <line x1="6" y1="30" x2="42" y2="30" {...strokeProps} />
          <line x1="9" y1="35" x2="9" y2="40" {...strokeProps} />
          <line x1="39" y1="35" x2="39" y2="40" {...strokeProps} />
        </svg>
      );

    case 'fridge_freezer':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="6" width="17" height="36" rx="1.5" {...strokeProps} />
          <line x1="6" y1="19" x2="23" y2="19" {...strokeProps} />
          <line x1="9.5" y1="11" x2="9.5" y2="15" {...strokeProps} />
          <line x1="9.5" y1="23" x2="9.5" y2="29" {...strokeProps} />
          <rect x="26" y="16" width="16" height="26" rx="1.5" {...strokeProps} />
          <line x1="26" y1="22" x2="42" y2="22" {...strokeProps} />
          <line x1="34" y1="28" x2="34" y2="36" {...strokeProps} />
          <line x1="30" y1="32" x2="38" y2="32" {...strokeProps} />
          <line x1="31.2" y1="29.2" x2="36.8" y2="34.8" {...strokeProps} />
          <line x1="36.8" y1="29.2" x2="31.2" y2="34.8" {...strokeProps} />
        </svg>
      );

    case 'washer':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="10" y="6" width="28" height="36" rx="2" {...strokeProps} />
          <line x1="10" y1="14" x2="38" y2="14" {...strokeProps} />
          <circle cx="15.5" cy="10" r="1" fill="currentColor" />
          <circle cx="20" cy="10" r="1" fill="currentColor" />
          <line x1="29" y1="10" x2="33" y2="10" {...strokeProps} />
          <circle cx="24" cy="28" r="8.5" {...strokeProps} />
          <circle cx="24" cy="28" r="5" {...strokeProps} />
        </svg>
      );

    case 'tv':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="5" y="10" width="38" height="24" rx="1.5" {...strokeProps} />
          <line x1="24" y1="34" x2="24" y2="39" {...strokeProps} />
          <line x1="15" y1="39" x2="33" y2="39" {...strokeProps} />
        </svg>
      );

    case 'chair_bench':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M9 10V26H21" {...strokeProps} />
          <line x1="9" y1="15" x2="19" y2="15" {...strokeProps} />
          <line x1="10" y1="26" x2="10" y2="39" {...strokeProps} />
          <line x1="20" y1="26" x2="20" y2="39" {...strokeProps} />
          <rect x="25" y="26" width="17" height="3.5" rx="0.8" {...strokeProps} />
          <line x1="27.5" y1="29.5" x2="27.5" y2="39" {...strokeProps} />
          <line x1="39.5" y1="29.5" x2="39.5" y2="39" {...strokeProps} />
        </svg>
      );

    case 'cooktop_oven':
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="9" y="7" width="30" height="34" rx="1.5" {...strokeProps} />
          <line x1="9" y1="15" x2="39" y2="15" {...strokeProps} />
          <circle cx="15" cy="11" r="1" fill="currentColor" />
          <circle cx="21" cy="11" r="1" fill="currentColor" />
          <circle cx="27" cy="11" r="1" fill="currentColor" />
          <circle cx="33" cy="11" r="1" fill="currentColor" />
          <line x1="15" y1="19" x2="33" y2="19" {...strokeProps} />
          <rect x="14" y="23" width="20" height="13" rx="1" {...strokeProps} />
        </svg>
      );
  }
};

const ICON_OPTIONS = [
  { id: 'wardrobe', label: 'Dolap / Шкаф / Wardrobe' },
  { id: 'tvstand', label: 'TV Ünitesi / ТВ тумба / TV Stand' },
  { id: 'nightstand', label: 'Komodin / Тумба / Nightstand' },
  { id: 'sofa', label: 'Koltuk / Диван / Sofa' },
  { id: 'bed', label: 'Yatak / Кровать / Bed' },
  { id: 'fridge_freezer', label: 'Buzdolabı & Dondurucu / Холодильник & Морозильник' },
  { id: 'washer', label: 'Çamaşır Makinesi / Стиральная машина' },
  { id: 'tv', label: 'Televizyon / Телевизор / TV' },
  { id: 'chair_bench', label: 'Sandalye & Bank / Стулья и скамьи' },
  { id: 'cooktop_oven', label: 'Ocak & Fırın / Плита и духовка' },
];

// ============================================================================
// 4. МОДУЛЬНЫЙ СЕРВИС ИИ-КОНСУЛЬТАНТА (ИЗОЛИРОВАННЫЙ СЛОЙ)
// ============================================================================

function useAIConsultant({ lang, products, categories, contacts }) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.tr;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 0 || (prev.length === 1 && prev[0].id === 'welcome')) {
        return [{ id: 'welcome', role: 'assistant', text: t.aiWelcome }];
      }
      return prev;
    });
  }, [lang, t.aiWelcome]);

  const queryCatalogAssistant = (userText) => {
    const published = products.filter((p) => p.published);
    if (published.length === 0) {
      return t.aiEmptyCatalogHint;
    }

    const q = userText.toLowerCase().trim();
    const matches = published.filter((item) => {
      const cat = categories.find((c) => c.id === item.categoryId);
      const haystack = [
        item.names?.tr,
        item.names?.ru,
        item.names?.en,
        item.aiSpecs,
        cat?.names?.tr,
        cat?.names?.ru,
        cat?.names?.en,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return q.split(/\s+/).some((word) => word.length > 1 && haystack.includes(word));
    });

    if (matches.length > 0) {
      const lines = matches.slice(0, 4).map((m) => {
        const title = m.names[lang] || m.names.tr;
        const specs = m.aiSpecs ? ` — ${m.aiSpecs}` : '';
        return `• ${title} (${m.price.toLocaleString()} ${t.currency})${specs}`;
      });
      return `${t.aiFoundProducts}\n${lines.join('\n')}`;
    }

    return `${t.aiEmptyCatalogHint.split('.')[0]}. Tel: ${contacts.phone1}`;
  };

  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    const userMsg = { id: Date.now().toString(), role: 'user', text: trimmed };
    const replyText = queryCatalogAssistant(trimmed);
    const botMsg = { id: (Date.now() + 1).toString(), role: 'assistant', text: replyText };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return {
    isOpen,
    setIsOpen,
    messages,
    input,
    setInput,
    sendMessage,
  };
}

// ============================================================================
// 5. ГЛАВНЫЙ КОМПОНЕНТ ПРИЛОЖЕНИЯ ÇELİK SPOT
// ============================================================================

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.LANG) || 'tr';
    } catch {
      return 'tr';
    }
  });

  const [showLangModal, setShowLangModal] = useState(() => {
    try {
      return !localStorage.getItem(STORAGE_KEYS.LANG);
    } catch {
      return true;
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    } catch {
      return 'dark';
    }
  });

  const t = TRANSLATIONS[lang] || TRANSLATIONS.tr;
  const isDark = theme === 'dark';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {}
  }, [theme]);

  const handleSelectLanguage = (selectedLang) => {
    setLang(selectedLang);
    setShowLangModal(false);
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, selectedLang);
      const savedProfile = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_PROFILE) || '{}');
      localStorage.setItem(
        STORAGE_KEYS.USER_PROFILE,
        JSON.stringify({ ...savedProfile, preferredLang: selectedLang })
      );
    } catch {}
  };

  // --- ДАННЫЕ КАТАЛОГА, АКЦИЙ И КОНТАКТОВ (ИЗНАЧАЛЬНО БЕЗ ТОВАРОВ) ---
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [promos, setPromos] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROMOS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [contacts, setContacts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONTACTS);
      return saved ? JSON.parse(saved) : INITIAL_CONTACTS;
    } catch {
      return INITIAL_CONTACTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch {}
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROMOS, JSON.stringify(promos));
    } catch {}
  }, [promos]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
    } catch {}
  }, [contacts]);

  // --- КЛИЕНТСКОЕ СОСТОЯНИЕ ---
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDrawer, setActiveDrawer] = useState(null);

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || '[]');
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
    } catch {
      return [];
    }
  });

  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(STORAGE_KEYS.USER_PROFILE) ||
          JSON.stringify({ name: '', phone: '', preferredLang: lang })
      );
    } catch {
      return { name: '', phone: '', preferredLang: lang };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  // --- БЕЗОПАСНОСТЬ И ЗАКРЫТАЯ РАБОЧАЯ ПАНЕЛЬ ---
  const [securityConfig, setSecurityConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SECURITY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      allowedIp: 'LOCAL-WORKSTATION-IP',
      currentDetectedIp: 'LOCAL-WORKSTATION-IP',
      accessKey: DEFAULT_ACCESS_KEY,
      adminPin: DEFAULT_ADMIN_PIN,
      isRevoked: false,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SECURITY, JSON.stringify(securityConfig));
    } catch {}
  }, [securityConfig]);

  useEffect(() => {
    let cancelled = false;
    fetch('https://api.ipify.org?format=json')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data?.ip) {
          setSecurityConfig((prev) => {
            const shouldAutoBind = prev.allowedIp === 'LOCAL-WORKSTATION-IP';
            return {
              ...prev,
              currentDetectedIp: data.ip,
              allowedIp: shouldAutoBind ? data.ip : prev.allowedIp,
            };
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const [showStaffGate, setShowStaffGate] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [is404Page, setIs404Page] = useState(false);

  // Проверка прямого обращения к /admin или /staff без авторизации -> 404
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if ((path === '/admin' || path === '/staff') && !isAdminAuthenticated) {
        setIs404Page(true);
      }
    }
  }, [isAdminAuthenticated]);

  // Строгая механика 7 нажатий/удержаний (0.7s - 1.3s каждое) за 15 секунд на логотипе Çelik Spot
  const pressStartRef = useRef(null);
  const firstPressTimestampRef = useRef(null);
  const validHoldCountRef = useRef(0);
  const timeoutResetRef = useRef(null);

  const resetSecretSequence = () => {
    if (timeoutResetRef.current) {
      clearTimeout(timeoutResetRef.current);
      timeoutResetRef.current = null;
    }
    pressStartRef.current = null;
    firstPressTimestampRef.current = null;
    validHoldCountRef.current = 0;
  };

  useEffect(() => {
    return () => {
      if (timeoutResetRef.current) {
        clearTimeout(timeoutResetRef.current);
      }
    };
  }, []);

  const handleLogoPointerDown = () => {
    const now = Date.now();

    if (firstPressTimestampRef.current && now - firstPressTimestampRef.current > 15000) {
      resetSecretSequence();
    }

    if (!firstPressTimestampRef.current) {
      firstPressTimestampRef.current = now;
      timeoutResetRef.current = setTimeout(() => {
        resetSecretSequence();
      }, 15000);
    }

    pressStartRef.current = now;
  };

  const handleLogoPointerUp = () => {
    if (!pressStartRef.current) return;
    const now = Date.now();
    const duration = now - pressStartRef.current;
    const totalElapsed = now - (firstPressTimestampRef.current || now);
    pressStartRef.current = null;

    if (totalElapsed > 15000) {
      resetSecretSequence();
      return;
    }

    const isValidDuration = duration >= 700 && duration <= 1300;

    if (isValidDuration) {
      validHoldCountRef.current += 1;
      if (validHoldCountRef.current >= 7) {
        resetSecretSequence();
        setShowStaffGate(true);
      }
    } else {
      resetSecretSequence();
    }
  };

  const handleLogoClick = () => {
    if (validHoldCountRef.current === 0 && !pressStartRef.current) {
      setSelectedCategoryId(null);
      setSearchQuery('');
      setIsAdminAuthenticated(false);
      setIs404Page(false);
    }
  };

  // --- ИИ-КОНСУЛЬТАНТ ---
  const ai = useAIConsultant({ lang, products, categories, contacts });

  // --- ФИЛЬТРАЦИЯ КАТЕГОРИЙ И ТОВАРОВ ---
  const sortedActiveCategories = useMemo(() => {
    return [...categories]
      .filter((c) => c.active)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [categories]);

  const publishedProducts = useMemo(() => {
    return products.filter((p) => p.published);
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = publishedProducts;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p) => {
        return (
          p.names.tr?.toLowerCase().includes(q) ||
          p.names.ru?.toLowerCase().includes(q) ||
          p.names.en?.toLowerCase().includes(q)
        );
      });
    } else if (selectedCategoryId) {
      list = list.filter((p) => p.categoryId === selectedCategoryId);
    } else {
      return [];
    }
    return list;
  }, [publishedProducts, searchQuery, selectedCategoryId]);

  const activePromos = useMemo(() => promos.filter((pr) => pr.active), [promos]);

  // --- ДЕЙСТВИЯ ИЗБРАННОГО И КОРЗИНЫ ---
  const toggleFavorite = (productId) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const addToCart = (productId) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { productId, qty: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId ? { ...item, qty: Math.max(0, item.qty + delta) } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.qty, 0), [cart]);

  if (is404Page && !isAdminAuthenticated) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center px-6 transition-colors duration-200 ${
          isDark ? 'bg-[#000000] text-[#DA3802]' : 'bg-[#FFFFFF] text-[#111111]'
        }`}
      >
        <div className="text-7xl font-extrabold tracking-tight mb-3">{t.notFoundTitle}</div>
        <p className="text-base opacity-80 mb-8">{t.notFoundText}</p>
        <button
          onClick={() => {
            setIs404Page(false);
            if (typeof window !== 'undefined' && window.history?.replaceState) {
              window.history.replaceState({}, '', '/');
            }
          }}
          className="px-6 py-3 rounded-lg font-semibold bg-[#DA3802] text-[#000000] transition-opacity hover:opacity-90"
        >
          {t.notFoundBack}
        </button>
      </div>
    );
  }

  if (isAdminAuthenticated) {
    return (
      <AdminDashboard
        lang={lang}
        setLang={handleSelectLanguage}
        theme={theme}
        setTheme={setTheme}
        t={t}
        categories={categories}
        setCategories={setCategories}
        products={products}
        setProducts={setProducts}
        promos={promos}
        setPromos={setPromos}
        contacts={contacts}
        setContacts={setContacts}
        securityConfig={securityConfig}
        setSecurityConfig={setSecurityConfig}
        onExit={() => setIsAdminAuthenticated(false)}
      />
    );
  }

  const currentCategoryObj = categories.find((c) => c.id === selectedCategoryId);

  return (
    <div
      className={`min-h-screen flex flex-col justify-between transition-colors duration-200 selection:bg-[#DA3802] selection:text-[#000000] ${
        isDark ? 'bg-[#000000] text-[#DA3802]' : 'bg-[#FFFFFF] text-[#111111]'
      }`}
    >
      {/* МОДАЛЬНОЕ ОКНО ВЫБОРА ЯЗЫКА ПРИ ПЕРВОМ ВХОДЕ */}
      {showLangModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 sm:p-8 shadow-2xl ${
              isDark
                ? 'bg-[#000000] border-[#1A1A1A] text-[#DA3802]'
                : 'bg-[#FFFFFF] border-neutral-200 text-[#111111]'
            }`}
          >
            <div className="text-center mb-6">
              <div className="text-2xl font-extrabold tracking-tight mb-2">Çelik Spot</div>
              <h2 className="text-base font-semibold">{t.selectLanguageTitle}</h2>
              <p className={`text-xs mt-1 ${isDark ? 'text-[#DA3802]/70' : 'text-neutral-500'}`}>
                {t.selectLanguageSubtitle}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {[
                { code: 'tr', label: 'Türkçe', sub: 'Varsayılan' },
                { code: 'ru', label: 'Русский', sub: 'Интерфейс на русском' },
                { code: 'en', label: 'English', sub: 'English interface' },
              ].map((item) => (
                <button
                  key={item.code}
                  onClick={() => handleSelectLanguage(item.code)}
                  className={`w-full flex items-center justify-between px-5 py-4 rounded-xl border font-bold transition-all ${
                    lang === item.code
                      ? 'bg-[#DA3802] text-[#000000] border-[#DA3802]'
                      : isDark
                      ? 'border-[#1A1A1A] hover:border-[#DA3802] text-[#DA3802]'
                      : 'border-neutral-200 hover:border-[#DA3802] text-[#111111]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`text-xs font-normal ${
                      lang === item.code
                        ? 'text-[#000000]/80'
                        : isDark
                        ? 'text-[#DA3802]/60'
                        : 'text-neutral-500'
                    }`}
                  >
                    {item.sub}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ОКНО ВЕРИФИКАЦИИ ПЕРСОНАЛА */}
      {showStaffGate && (
        <StaffGateModal
          isDark={isDark}
          t={t}
          securityConfig={securityConfig}
          setSecurityConfig={setSecurityConfig}
          onClose={() => setShowStaffGate(false)}
          onSuccess={() => {
            setShowStaffGate(false);
            setIsAdminAuthenticated(true);
          }}
        />
      )}

      {/* ШАПКА САЙТА */}
      <header
        className={`sticky top-0 z-30 border-b transition-colors ${
          isDark ? 'bg-[#000000]/95 border-[#141414]' : 'bg-[#FFFFFF]/95 border-neutral-200'
        } backdrop-blur-md`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="relative select-none">
              <button
                type="button"
                onClick={handleLogoClick}
                onPointerDown={handleLogoPointerDown}
                onPointerUp={handleLogoPointerUp}
                onPointerCancel={resetSecretSequence}
                onPointerLeave={() => {
                  if (pressStartRef.current) {
                    resetSecretSequence();
                  }
                }}
                className="text-left focus:outline-none flex items-center gap-2 cursor-pointer"
                title="Çelik Spot"
              >
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Çelik Spot
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <div
                className={`flex items-center rounded-lg border p-0.5 text-xs font-bold ${
                  isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                }`}
              >
                {['tr', 'ru', 'en'].map((code) => (
                  <button
                    key={code}
                    onClick={() => handleSelectLanguage(code)}
                    className={`px-2 py-1 rounded-md uppercase transition-colors ${
                      lang === code
                        ? 'bg-[#DA3802] text-[#000000]'
                        : isDark
                        ? 'text-[#DA3802]/80 hover:text-[#DA3802]'
                        : 'text-neutral-700 hover:text-black'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                aria-label="Toggle Theme"
                className={`p-2.5 rounded-lg border transition-colors ${
                  isDark
                    ? 'border-[#1A1A1A] hover:border-[#DA3802] text-[#DA3802]'
                    : 'border-neutral-200 hover:border-[#DA3802] text-[#111111]'
                }`}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setActiveDrawer('favorites')}
                aria-label={t.favorites}
                className={`relative p-2.5 rounded-lg border transition-colors ${
                  isDark
                    ? 'border-[#1A1A1A] hover:border-[#DA3802] text-[#DA3802]'
                    : 'border-neutral-200 hover:border-[#DA3802] text-[#111111]'
                }`}
              >
                <Heart className="w-4 h-4" />
                {favorites.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DA3802] text-[#000000] text-[10px] font-extrabold flex items-center justify-center">
                    {favorites.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveDrawer('cart')}
                aria-label={t.cart}
                className={`relative p-2.5 rounded-lg border transition-colors ${
                  isDark
                    ? 'border-[#1A1A1A] hover:border-[#DA3802] text-[#DA3802]'
                    : 'border-neutral-200 hover:border-[#DA3802] text-[#111111]'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DA3802] text-[#000000] text-[10px] font-extrabold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveDrawer('account')}
                aria-label={t.account}
                className={`p-2.5 rounded-lg border transition-colors ${
                  isDark
                    ? 'border-[#1A1A1A] hover:border-[#DA3802] text-[#DA3802]'
                    : 'border-neutral-200 hover:border-[#DA3802] text-[#111111]'
                }`}
              >
                <User className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-3.5 relative">
            <Search
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                isDark ? 'text-[#DA3802]/60' : 'text-neutral-400'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
                isDark
                  ? 'bg-[#000000] border-[#1A1A1A] focus:border-[#DA3802] text-[#DA3802] placeholder-[#DA3802]/40'
                  : 'bg-[#FFFFFF] border-neutral-200 focus:border-[#DA3802] text-[#111111] placeholder-neutral-400'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 opacity-70 hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ОСНОВНОЙ КОНТЕНТ КАТАЛОГА */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activePromos.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2.5">
            {activePromos.map((promo) => (
              <div
                key={promo.id}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#DA3802] text-[#000000] text-xs sm:text-sm font-bold"
              >
                <Tag className="w-4 h-4 shrink-0" />
                <span>{promo.titles[lang] || promo.titles.tr}</span>
                {promo.badge && (
                  <span className="px-2 py-0.5 rounded bg-[#000000] text-[#DA3802] text-xs font-extrabold">
                    {promo.badge}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {!selectedCategoryId && !searchQuery.trim() && (
          <section>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
              {sortedActiveCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`group flex flex-col items-center justify-center text-center p-5 sm:p-6 rounded-2xl border transition-all duration-150 cursor-pointer ${
                    isDark
                      ? 'bg-[#000000] border-[#1A1A1A] hover:border-[#DA3802] hover:bg-[#DA3802] text-[#DA3802] hover:text-[#000000]'
                      : 'bg-[#FFFFFF] border-neutral-200 hover:border-[#DA3802] hover:bg-[#DA3802] text-[#111111] hover:text-[#000000]'
                  }`}
                >
                  <div className="mb-3.5 transition-transform duration-150 group-hover:scale-105">
                    <CategoryVectorIcon name={cat.icon} className="w-11 h-11 sm:w-12 sm:h-12" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold leading-snug">
                    {cat.names[lang] || cat.names.tr}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {(selectedCategoryId || searchQuery.trim()) && (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <button
                onClick={() => {
                  setSelectedCategoryId(null);
                  setSearchQuery('');
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold transition-colors ${
                  isDark
                    ? 'border-[#1A1A1A] hover:border-[#DA3802] text-[#DA3802]'
                    : 'border-neutral-200 hover:border-[#DA3802] text-[#111111]'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.backToCategories}</span>
              </button>

              {currentCategoryObj && !searchQuery.trim() && (
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
                  {currentCategoryObj.names[lang] || currentCategoryObj.names.tr}
                </h1>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
              {sortedActiveCategories.map((cat) => {
                const isSelected = cat.id === selectedCategoryId && !searchQuery.trim();
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategoryId(cat.id);
                    }}
                    className={`shrink-0 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors ${
                      isSelected
                        ? 'bg-[#DA3802] text-[#000000] border-[#DA3802]'
                        : isDark
                        ? 'border-[#1A1A1A] text-[#DA3802]/80 hover:border-[#DA3802]'
                        : 'border-neutral-200 text-neutral-700 hover:border-[#DA3802]'
                    }`}
                  >
                    {cat.names[lang] || cat.names.tr}
                  </button>
                );
              })}
            </div>

            {filteredProducts.length === 0 ? (
              <div
                className={`w-full py-20 px-6 rounded-2xl border text-center ${
                  isDark ? 'border-[#141414] bg-[#000000]' : 'border-neutral-200 bg-[#FFFFFF]'
                }`}
              >
                <p
                  className={`text-base sm:text-lg font-medium ${
                    isDark ? 'text-[#DA3802]/80' : 'text-neutral-600'
                  }`}
                >
                  {searchQuery.trim() ? t.emptySearch : t.emptyCategory}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProducts.map((product) => {
                  const isFav = favorites.includes(product.id);
                  const inCartItem = cart.find((c) => c.productId === product.id);
                  const title = product.names[lang] || product.names.tr;

                  return (
                    <article
                      key={product.id}
                      className={`group rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors ${
                        isDark
                          ? 'bg-[#000000] border-[#1A1A1A] hover:border-[#DA3802]'
                          : 'bg-[#FFFFFF] border-neutral-200 hover:border-[#DA3802]'
                      }`}
                    >
                      <div
                        className={`relative aspect-[4/3] w-full overflow-hidden flex items-center justify-center ${
                          isDark ? 'bg-[#0A0A0A]' : 'bg-neutral-50'
                        }`}
                      >
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <CategoryVectorIcon
                            name={
                              categories.find((c) => c.id === product.categoryId)?.icon ||
                              'wardrobe'
                            }
                            className="w-14 h-14 opacity-40"
                          />
                        )}

                        <button
                          onClick={() => toggleFavorite(product.id)}
                          aria-label={t.favorites}
                          className={`absolute top-3 right-3 p-2.5 rounded-xl border transition-colors ${
                            isFav
                              ? 'bg-[#DA3802] text-[#000000] border-[#DA3802]'
                              : isDark
                              ? 'bg-[#000000]/80 border-[#1A1A1A] text-[#DA3802] hover:border-[#DA3802]'
                              : 'bg-[#FFFFFF]/90 border-neutral-200 text-[#111111] hover:border-[#DA3802]'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="p-4 sm:p-5 flex flex-col gap-3">
                        <h3 className="text-base font-bold leading-snug line-clamp-2">{title}</h3>
                        <div className="flex items-center justify-between gap-3 pt-1">
                          <div className="text-lg font-extrabold tracking-tight">
                            {Number(product.price).toLocaleString()} {t.currency}
                          </div>
                          <button
                            onClick={() => addToCart(product.id)}
                            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-colors ${
                              inCartItem
                                ? 'bg-[#DA3802] text-[#000000]'
                                : isDark
                                ? 'border border-[#DA3802] text-[#DA3802] hover:bg-[#DA3802] hover:text-[#000000]'
                                : 'border border-[#111111] text-[#111111] hover:bg-[#DA3802] hover:border-[#DA3802] hover:text-[#000000]'
                            }`}
                          >
                            {inCartItem ? `${t.inCart} (${inCartItem.qty})` : t.addToCart}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* ПОДВАЛ (КОНТАКТЫ И АДРЕС МАГАЗИНА) */}
      <footer
        className={`border-t transition-colors ${
          isDark ? 'border-[#141414] bg-[#000000]' : 'border-neutral-200 bg-[#FFFFFF]'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
              <a
                href={`tel:${contacts.phone1.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 text-sm sm:text-base font-bold hover:underline"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>{contacts.phone1}</span>
              </a>

              <a
                href={`tel:${contacts.phone2.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 text-sm sm:text-base font-bold hover:underline"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>{contacts.phone2}</span>
              </a>
            </div>

            <div>
              <a
                href={contacts.mapUrl}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-start sm:items-center gap-2 text-xs sm:text-sm font-medium transition-opacity hover:opacity-80 ${
                  isDark ? 'text-[#DA3802]/85' : 'text-neutral-700'
                }`}
              >
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
                <span>{contacts.address}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* МОДУЛЬНАЯ КНОПКА И ОКНО ИИ-МЕНЕДЖЕРА */}
      <div className="fixed bottom-5 right-5 z-40">
        {!ai.isOpen ? (
          <button
            onClick={() => ai.setIsOpen(true)}
            aria-label={t.aiAssistantTitle}
            className="p-3.5 rounded-2xl bg-[#DA3802] text-[#000000] shadow-xl flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
          >
            <Bot className="w-6 h-6" />
          </button>
        ) : (
          <div
            className={`w-[calc(100vw-2.5rem)] sm:w-96 rounded-2xl border shadow-2xl overflow-hidden flex flex-col ${
              isDark
                ? 'bg-[#000000] border-[#1A1A1A] text-[#DA3802]'
                : 'bg-[#FFFFFF] border-neutral-200 text-[#111111]'
            }`}
          >
            <div className="px-4 py-3.5 bg-[#DA3802] text-[#000000] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Bot className="w-5 h-5" />
                <div>
                  <div className="text-sm font-extrabold leading-none">{t.aiAssistantTitle}</div>
                  <div className="text-[11px] font-medium opacity-85 mt-0.5">
                    {t.aiAssistantSubtitle}
                  </div>
                </div>
              </div>
              <button
                onClick={() => ai.setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-black/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 h-72 overflow-y-auto flex flex-col gap-3 text-xs sm:text-sm">
              {ai.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-xl whitespace-pre-line leading-relaxed ${
                    msg.role === 'user'
                      ? 'self-end bg-[#DA3802] text-[#000000] font-semibold'
                      : isDark
                      ? 'self-start border border-[#1A1A1A] text-[#DA3802]'
                      : 'self-start border border-neutral-200 text-[#111111]'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>

            <div
              className={`p-3 border-t flex items-center gap-2 ${
                isDark ? 'border-[#141414]' : 'border-neutral-200'
              }`}
            >
              <input
                type="text"
                value={ai.input}
                onChange={(e) => ai.setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && ai.sendMessage()}
                placeholder={t.aiPlaceholder}
                className={`flex-1 px-3 py-2 rounded-xl border text-xs sm:text-sm outline-none ${
                  isDark
                    ? 'bg-[#000000] border-[#1A1A1A] focus:border-[#DA3802] text-[#DA3802] placeholder-[#DA3802]/40'
                    : 'bg-[#FFFFFF] border-neutral-200 focus:border-[#DA3802] text-[#111111] placeholder-neutral-400'
                }`}
              />
              <button
                onClick={ai.sendMessage}
                className="p-2.5 rounded-xl bg-[#DA3802] text-[#000000] hover:opacity-90 transition-opacity"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* БОКОВАЯ ПАНЕЛЬ */}
      {activeDrawer && (
        <ClientSideDrawer
          type={activeDrawer}
          onClose={() => setActiveDrawer(null)}
          isDark={isDark}
          lang={lang}
          onSelectLang={handleSelectLanguage}
          t={t}
          products={products}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          cart={cart}
          updateCartQty={updateCartQty}
          removeFromCart={removeFromCart}
          setCart={setCart}
          orders={orders}
          setOrders={setOrders}
          userProfile={userProfile}
          setUserProfile={setUserProfile}
        />
      )}
    </div>
  );
}

// ============================================================================
// 6. БОКОВАЯ ПАНЕЛЬ ПОКУПАТЕЛЯ (ИЗБРАННОЕ, КОРЗИНА, ПРОФИЛЬ)
// ============================================================================

function ClientSideDrawer({
  type,
  onClose,
  isDark,
  lang,
  onSelectLang,
  t,
  products,
  favorites,
  toggleFavorite,
  cart,
  updateCartQty,
  removeFromCart,
  setCart,
  orders,
  setOrders,
  userProfile,
  setUserProfile,
}) {
  const [orderName, setOrderName] = useState(userProfile.name || '');
  const [orderPhone, setOrderPhone] = useState(userProfile.phone || '');
  const [orderNote, setOrderNote] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  const [profileName, setProfileName] = useState(userProfile.name || '');
  const [profilePhone, setProfilePhone] = useState(userProfile.phone || '');
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  const favoriteProducts = products.filter((p) => favorites.includes(p.id) && p.published);
  const cartDetailed = cart
    .map((item) => {
      const prod = products.find((p) => p.id === item.productId && p.published);
      return prod ? { ...item, product: prod } : null;
    })
    .filter(Boolean);

  const totalAmount = cartDetailed.reduce(
    (sum, item) => sum + Number(item.product.price) * item.qty,
    0
  );

  const handleCheckout = (e) => {
    e.preventDefault();
    if (!orderName.trim() || !orderPhone.trim() || cartDetailed.length === 0) return;

    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleDateString(),
      name: orderName.trim(),
      phone: orderPhone.trim(),
      note: orderNote.trim(),
      items: cartDetailed.map((c) => ({
        title: c.product.names[lang] || c.product.names.tr,
        qty: c.qty,
        price: c.product.price,
      })),
      total: totalAmount,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setOrderNote('');
    setOrderSubmitted(true);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updated = { name: profileName, phone: profilePhone, preferredLang: lang };
    setUserProfile(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(updated));
    } catch {}
    setProfileSavedToast(true);
    setTimeout(() => setProfileSavedToast(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs">
      <div
        className={`w-full max-w-md h-full border-l flex flex-col justify-between overflow-y-auto ${
          isDark
            ? 'bg-[#000000] border-[#1A1A1A] text-[#DA3802]'
            : 'bg-[#FFFFFF] border-neutral-200 text-[#111111]'
        }`}
      >
        <div>
          <div
            className={`px-5 py-4 border-b flex items-center justify-between sticky top-0 z-10 ${
              isDark ? 'bg-[#000000] border-[#141414]' : 'bg-[#FFFFFF] border-neutral-200'
            }`}
          >
            <h2 className="text-base font-extrabold">
              {type === 'favorites' && t.favorites}
              {type === 'cart' && t.cart}
              {type === 'account' && t.profileTitle}
            </h2>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg border ${
                isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {type === 'favorites' && (
            <div className="p-5">
              {favoriteProducts.length === 0 ? (
                <p className="text-sm opacity-70 text-center py-12">{t.emptyFavorites}</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {favoriteProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                        isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold">
                          {prod.names[lang] || prod.names.tr}
                        </div>
                        <div className="text-xs font-extrabold mt-1">
                          {Number(prod.price).toLocaleString()} {t.currency}
                        </div>
                      </div>
                      <button
                        onClick={() => toggleFavorite(prod.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#DA3802] text-[#000000] text-xs font-bold"
                      >
                        {t.remove}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {type === 'cart' && (
            <div className="p-5">
              {orderSubmitted ? (
                <div className="p-5 rounded-2xl bg-[#DA3802] text-[#000000] font-bold text-sm">
                  {t.orderSuccess}
                </div>
              ) : cartDetailed.length === 0 ? (
                <p className="text-sm opacity-70 text-center py-12">{t.emptyCart}</p>
              ) : (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-3">
                    {cartDetailed.map(({ product, qty }) => (
                      <div
                        key={product.id}
                        className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                          isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate">
                            {product.names[lang] || product.names.tr}
                          </div>
                          <div className="text-xs font-extrabold mt-0.5">
                            {(Number(product.price) * qty).toLocaleString()} {t.currency}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => updateCartQty(product.id, -1)}
                            className={`w-7 h-7 rounded-lg border font-bold ${
                              isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                            }`}
                          >
                            -
                          </button>
                          <span className="text-xs font-extrabold w-4 text-center">{qty}</span>
                          <button
                            onClick={() => updateCartQty(product.id, 1)}
                            className={`w-7 h-7 rounded-lg border font-bold ${
                              isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                            }`}
                          >
                            +
                          </button>
                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="p-1.5 opacity-70 hover:opacity-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    className={`pt-3 border-t flex items-center justify-between text-base font-extrabold ${
                      isDark ? 'border-[#141414]' : 'border-neutral-200'
                    }`}
                  >
                    <span>{t.total}:</span>
                    <span>
                      {totalAmount.toLocaleString()} {t.currency}
                    </span>
                  </div>

                  <form onSubmit={handleCheckout} className="flex flex-col gap-3 pt-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider opacity-80">
                      {t.checkoutTitle}
                    </div>
                    <input
                      type="text"
                      required
                      value={orderName}
                      onChange={(e) => setOrderName(e.target.value)}
                      placeholder={t.customerName}
                      className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                        isDark
                          ? 'bg-[#000000] border-[#1A1A1A] focus:border-[#DA3802]'
                          : 'bg-[#FFFFFF] border-neutral-200 focus:border-[#DA3802]'
                      }`}
                    />
                    <input
                      type="tel"
                      required
                      value={orderPhone}
                      onChange={(e) => setOrderPhone(e.target.value)}
                      placeholder={t.customerPhone}
                      className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                        isDark
                          ? 'bg-[#000000] border-[#1A1A1A] focus:border-[#DA3802]'
                          : 'bg-[#FFFFFF] border-neutral-200 focus:border-[#DA3802]'
                      }`}
                    />
                    <input
                      type="text"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder={t.customerNote}
                      className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                        isDark
                          ? 'bg-[#000000] border-[#1A1A1A] focus:border-[#DA3802]'
                          : 'bg-[#FFFFFF] border-neutral-200 focus:border-[#DA3802]'
                      }`}
                    />
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#DA3802] text-[#000000] font-extrabold text-sm hover:opacity-90 transition-opacity"
                    >
                      {t.submitOrder}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {type === 'account' && (
            <div className="p-5 flex flex-col gap-6">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider mb-2">
                  {t.languageSetting}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { code: 'tr', label: 'Türkçe' },
                    { code: 'ru', label: 'Русский' },
                    { code: 'en', label: 'English' },
                  ].map((item) => (
                    <button
                      key={item.code}
                      onClick={() => onSelectLang(item.code)}
                      className={`py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                        lang === item.code
                          ? 'bg-[#DA3802] text-[#000000] border-[#DA3802]'
                          : isDark
                          ? 'border-[#1A1A1A] text-[#DA3802]'
                          : 'border-neutral-200 text-[#111111]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="flex flex-col gap-3">
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder={t.customerName}
                  className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    isDark
                      ? 'bg-[#000000] border-[#1A1A1A] focus:border-[#DA3802]'
                      : 'bg-[#FFFFFF] border-neutral-200 focus:border-[#DA3802]'
                  }`}
                />
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  placeholder={t.customerPhone}
                  className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    isDark
                      ? 'bg-[#000000] border-[#1A1A1A] focus:border-[#DA3802]'
                      : 'bg-[#FFFFFF] border-neutral-200 focus:border-[#DA3802]'
                  }`}
                />
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-[#DA3802] text-[#000000] text-sm font-extrabold"
                >
                  {t.saveProfile}
                </button>
                {profileSavedToast && (
                  <div className="text-xs font-bold text-center">{t.profileSaved}</div>
                )}
              </form>

              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider mb-3">
                  {t.orderHistory}
                </div>
                {orders.length === 0 ? (
                  <p className="text-xs opacity-70">{t.noOrders}</p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className={`p-3 rounded-xl border text-xs ${
                          isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                        }`}
                      >
                        <div className="flex justify-between font-bold mb-1">
                          <span>{ord.id}</span>
                          <span>{ord.date}</span>
                        </div>
                        <div className="font-extrabold">
                          {Number(ord.total).toLocaleString()} {t.currency}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. ОКНО ПРОВЕРКИ ДОСТУПА ПЕРСОНАЛА (БЕЗ ОТОБРАЖЕНИЯ IP)
// ============================================================================

function StaffGateModal({
  isDark,
  t,
  securityConfig,
  setSecurityConfig,
  onClose,
  onSuccess,
}) {
  const [keyInput, setKeyInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || '').trim();
      setKeyInput(content);
      setErrorMsg('');
    };
    reader.readAsText(file);
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (securityConfig.isRevoked) {
      setErrorMsg(t.deviceRevokedMsg);
      return;
    }

    const effectiveAllowedIp =
      securityConfig.allowedIp === 'LOCAL-WORKSTATION-IP' &&
      securityConfig.currentDetectedIp !== 'LOCAL-WORKSTATION-IP'
        ? securityConfig.currentDetectedIp
        : securityConfig.allowedIp;

    if (effectiveAllowedIp !== securityConfig.allowedIp) {
      setSecurityConfig((prev) => ({
        ...prev,
        allowedIp: effectiveAllowedIp,
      }));
    }

    const ipMatches = securityConfig.currentDetectedIp === effectiveAllowedIp;
    const keyMatches = keyInput.trim() === securityConfig.accessKey;
    const pinMatches = pinInput.trim() === securityConfig.adminPin;

    if (ipMatches && keyMatches && pinMatches) {
      onSuccess();
    } else {
      setErrorMsg(t.accessDeniedMsg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
          isDark
            ? 'bg-[#000000] border-[#1A1A1A] text-[#DA3802]'
            : 'bg-[#FFFFFF] border-neutral-200 text-[#111111]'
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5" />
            <h2 className="text-base font-extrabold">{t.staffGateTitle}</h2>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg border ${
              isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs opacity-75 mb-5">{t.staffGateSubtitle}</p>

        <form onSubmit={handleVerify} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-bold mb-1.5">{t.passFileLabel}</label>
            <div className="flex gap-2">
              <input
                type="password"
                required
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="CS-TR-34-..."
                className={`flex-1 px-3 py-2.5 rounded-xl border text-xs font-mono outline-none ${
                  isDark
                    ? 'bg-[#000000] border-[#1A1A1A] focus:border-[#DA3802]'
                    : 'bg-[#FFFFFF] border-neutral-200 focus:border-[#DA3802]'
                }`}
              />
              <label className="px-3 py-2.5 rounded-xl bg-[#DA3802] text-[#000000] text-xs font-extrabold cursor-pointer flex items-center gap-1.5 shrink-0">
                <FileKey className="w-4 h-4" />
                <span>.key</span>
                <input type="file" accept=".key,.txt" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">{t.adminPinLabel}</label>
            <input
              type="password"
              required
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••••"
              className={`w-full px-3 py-2.5 rounded-xl border text-xs font-mono outline-none ${
                isDark
                  ? 'bg-[#000000] border-[#1A1A1A] focus:border-[#DA3802]'
                  : 'bg-[#FFFFFF] border-neutral-200 focus:border-[#DA3802]'
              }`}
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl border border-[#DA3802] text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#DA3802] text-[#000000] font-extrabold text-sm hover:opacity-90 transition-opacity mt-1"
          >
            {t.verifyAccessBtn}
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 8. ПОЛНОЦЕННАЯ ЗАКРЫТАЯ РАБОЧАЯ ПАНЕЛЬ УПРАВЛЕНИЯ (ADMIN DASHBOARD)
// ============================================================================

function AdminDashboard({
  lang,
  setLang,
  theme,
  setTheme,
  t,
  categories,
  setCategories,
  products,
  setProducts,
  promos,
  setPromos,
  contacts,
  setContacts,
  securityConfig,
  setSecurityConfig,
  onExit,
}) {
  const isDark = theme === 'dark';
  const [activeTab, setActiveTab] = useState('products');

  const [editingProductId, setEditingProductId] = useState(null);
  const [prodForm, setProdForm] = useState({
    categoryId: categories[0]?.id || 'dolaplar',
    image: '',
    nameTr: '',
    nameRu: '',
    nameEn: '',
    price: '',
    aiSpecs: '',
    published: true,
  });

  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [catForm, setCatForm] = useState({
    nameTr: '',
    nameRu: '',
    nameEn: '',
    icon: 'wardrobe',
    order: categories.length + 1,
    active: true,
  });
  const [deleteCatConfirmId, setDeleteCatConfirmId] = useState(null);

  const [promoForm, setPromoForm] = useState({
    titleTr: '',
    titleRu: '',
    titleEn: '',
    badge: '',
    active: true,
  });

  const [contactForm, setContactForm] = useState(contacts);
  const [contactSaved, setContactSaved] = useState(false);

  const handleProductImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setProdForm((prev) => ({ ...prev, image: String(ev.target?.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!prodForm.nameTr.trim() && !prodForm.nameRu.trim() && !prodForm.nameEn.trim()) return;

    const fallbackName =
      prodForm.nameTr.trim() || prodForm.nameRu.trim() || prodForm.nameEn.trim();

    const itemData = {
      id: editingProductId || `prod-${Date.now()}`,
      categoryId: prodForm.categoryId,
      image: prodForm.image.trim(),
      names: {
        tr: prodForm.nameTr.trim() || fallbackName,
        ru: prodForm.nameRu.trim() || fallbackName,
        en: prodForm.nameEn.trim() || fallbackName,
      },
      price: Number(prodForm.price) || 0,
      aiSpecs: prodForm.aiSpecs.trim(),
      published: Boolean(prodForm.published),
    };

    if (editingProductId) {
      setProducts((prev) => prev.map((p) => (p.id === editingProductId ? itemData : p)));
      setEditingProductId(null);
    } else {
      setProducts((prev) => [itemData, ...prev]);
    }

    setProdForm({
      categoryId: categories[0]?.id || 'dolaplar',
      image: '',
      nameTr: '',
      nameRu: '',
      nameEn: '',
      price: '',
      aiSpecs: '',
      published: true,
    });
  };

  const startEditProduct = (prod) => {
    setEditingProductId(prod.id);
    setProdForm({
      categoryId: prod.categoryId,
      image: prod.image || '',
      nameTr: prod.names.tr || '',
      nameRu: prod.names.ru || '',
      nameEn: prod.names.en || '',
      price: String(prod.price || ''),
      aiSpecs: prod.aiSpecs || '',
      published: prod.published,
    });
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    const fallback = catForm.nameTr.trim() || catForm.nameRu.trim() || catForm.nameEn.trim();
    if (!fallback) return;

    const catData = {
      id: editingCategoryId || `cat-${Date.now()}`,
      slug: editingCategoryId || `cat-${Date.now()}`,
      icon: catForm.icon,
      order: Number(catForm.order) || 1,
      active: Boolean(catForm.active),
      names: {
        tr: catForm.nameTr.trim() || fallback,
        ru: catForm.nameRu.trim() || fallback,
        en: catForm.nameEn.trim() || fallback,
      },
    };

    if (editingCategoryId) {
      setCategories((prev) => prev.map((c) => (c.id === editingCategoryId ? catData : c)));
      setEditingCategoryId(null);
    } else {
      setCategories((prev) => [...prev, catData]);
    }

    setCatForm({
      nameTr: '',
      nameRu: '',
      nameEn: '',
      icon: 'wardrobe',
      order: categories.length + 2,
      active: true,
    });
  };

  const handleDeleteCategory = (catId) => {
    const hasProducts = products.some((p) => p.categoryId === catId);
    if (hasProducts && deleteCatConfirmId !== catId) {
      setDeleteCatConfirmId(catId);
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    setDeleteCatConfirmId(null);
  };

  const handleAddPromo = (e) => {
    e.preventDefault();
    const fallback =
      promoForm.titleTr.trim() || promoForm.titleRu.trim() || promoForm.titleEn.trim();
    if (!fallback) return;

    const newPromo = {
      id: `promo-${Date.now()}`,
      titles: {
        tr: promoForm.titleTr.trim() || fallback,
        ru: promoForm.titleRu.trim() || fallback,
        en: promoForm.titleEn.trim() || fallback,
      },
      badge: promoForm.badge.trim(),
      active: Boolean(promoForm.active),
    };
    setPromos((prev) => [newPromo, ...prev]);
    setPromoForm({ titleTr: '', titleRu: '', titleEn: '', badge: '', active: true });
  };

  const handleDownloadKeyFile = () => {
    const blob = new Blob([securityConfig.accessKey], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'staff-pass.key';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`min-h-screen transition-colors ${
        isDark ? 'bg-[#000000] text-[#DA3802]' : 'bg-[#FFFFFF] text-[#111111]'
      }`}
    >
      <header
        className={`border-b px-4 sm:px-6 py-4 sticky top-0 z-30 ${
          isDark ? 'bg-[#000000] border-[#141414]' : 'bg-[#FFFFFF] border-neutral-200'
        }`}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xl font-extrabold">Çelik Spot</span>
            <span className="px-2.5 py-1 rounded-md bg-[#DA3802] text-[#000000] text-xs font-extrabold">
              ADMIN
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`flex items-center rounded-lg border p-0.5 text-xs font-bold ${
                isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
              }`}
            >
              {['tr', 'ru', 'en'].map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`px-2 py-1 rounded uppercase ${
                    lang === code ? 'bg-[#DA3802] text-[#000000]' : ''
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className={`p-2 rounded-lg border ${
                isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#DA3802] text-[#000000] text-xs font-extrabold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.exitAdmin}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { id: 'products', label: `${t.tabProducts} (${products.length})` },
            { id: 'categories', label: `${t.tabCategories} (${categories.length})` },
            { id: 'promos', label: `${t.tabPromos} (${promos.length})` },
            { id: 'contacts', label: t.tabContacts },
            { id: 'security', label: t.tabSecurity },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-extrabold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#DA3802] text-[#000000] border-[#DA3802]'
                  : isDark
                  ? 'border-[#1A1A1A] hover:border-[#DA3802]'
                  : 'border-neutral-200 hover:border-[#DA3802]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveProduct}
              className={`lg:col-span-5 p-5 rounded-2xl border flex flex-col gap-3.5 h-fit ${
                isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
              }`}
            >
              <h2 className="text-base font-extrabold">
                {editingProductId ? t.editProduct : t.addProduct}
              </h2>

              <div>
                <label className="block text-xs font-bold mb-1">{t.productCategory}</label>
                <select
                  value={prodForm.categoryId}
                  onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none ${
                    isDark
                      ? 'bg-[#000000] border-[#1A1A1A] text-[#DA3802]'
                      : 'bg-[#FFFFFF] border-neutral-200 text-[#111111]'
                  }`}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.names[lang] || c.names.tr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">{t.productPhoto}</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={prodForm.image}
                    onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                    placeholder="https://..."
                    className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${
                      isDark
                        ? 'bg-[#000000] border-[#1A1A1A]'
                        : 'bg-[#FFFFFF] border-neutral-200'
                    }`}
                  />
                  <label className="px-3 py-2 rounded-xl bg-[#DA3802] text-[#000000] text-xs font-extrabold cursor-pointer flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <input
                type="text"
                required
                value={prodForm.nameTr}
                onChange={(e) => setProdForm({ ...prodForm, nameTr: e.target.value })}
                placeholder={t.productNameTr}
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <input
                type="text"
                value={prodForm.nameRu}
                onChange={(e) => setProdForm({ ...prodForm, nameRu: e.target.value })}
                placeholder={t.productNameRu}
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <input
                type="text"
                value={prodForm.nameEn}
                onChange={(e) => setProdForm({ ...prodForm, nameEn: e.target.value })}
                placeholder={t.productNameEn}
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <input
                type="number"
                required
                min="0"
                value={prodForm.price}
                onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                placeholder={t.productPrice}
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <textarea
                rows={2}
                value={prodForm.aiSpecs}
                onChange={(e) => setProdForm({ ...prodForm, aiSpecs: e.target.value })}
                placeholder={t.productAiSpecs}
                className={`px-3 py-2 rounded-xl border text-xs outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />

              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.published}
                  onChange={(e) => setProdForm({ ...prodForm, published: e.target.checked })}
                  className="accent-[#DA3802]"
                />
                <span>{t.productPublished}</span>
              </label>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#DA3802] text-[#000000] font-extrabold text-sm"
                >
                  {t.save}
                </button>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProductId(null);
                      setProdForm({
                        categoryId: categories[0]?.id || 'dolaplar',
                        image: '',
                        nameTr: '',
                        nameRu: '',
                        nameEn: '',
                        price: '',
                        aiSpecs: '',
                        published: true,
                      });
                    }}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold ${
                      isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                    }`}
                  >
                    {t.cancel}
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              {products.length === 0 ? (
                <div
                  className={`p-12 rounded-2xl border text-center text-sm opacity-75 ${
                    isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                  }`}
                >
                  {t.emptyCategory}
                </div>
              ) : (
                products.map((prod) => {
                  const cat = categories.find((c) => c.id === prod.categoryId);
                  return (
                    <div
                      key={prod.id}
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                        isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {prod.image ? (
                          <img
                            src={prod.image}
                            alt=""
                            className="w-14 h-14 rounded-xl object-cover shrink-0"
                          />
                        ) : (
                          <div
                            className={`w-14 h-14 rounded-xl border flex items-center justify-center shrink-0 ${
                              isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                            }`}
                          >
                            <CategoryVectorIcon name={cat?.icon || 'wardrobe'} className="w-7 h-7" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold truncate">
                            {prod.names[lang] || prod.names.tr}
                          </div>
                          <div className="text-xs opacity-70">
                            {cat?.names[lang] || cat?.names.tr} •{' '}
                            {Number(prod.price).toLocaleString()} {t.currency}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() =>
                            setProducts((prev) =>
                              prev.map((p) =>
                                p.id === prod.id ? { ...p, published: !p.published } : p
                              )
                            )
                          }
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold ${
                            prod.published
                              ? 'bg-[#DA3802] text-[#000000]'
                              : isDark
                              ? 'border border-[#1A1A1A] opacity-60'
                              : 'border border-neutral-200 opacity-60'
                          }`}
                        >
                          {prod.published ? t.productPublished : t.productHidden}
                        </button>
                        <button
                          onClick={() => startEditProduct(prod)}
                          className={`p-2 rounded-lg border ${
                            isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                          }`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            setProducts((prev) => prev.filter((p) => p.id !== prod.id))
                          }
                          className={`p-2 rounded-lg border ${
                            isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveCategory}
              className={`lg:col-span-5 p-5 rounded-2xl border flex flex-col gap-3.5 h-fit ${
                isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
              }`}
            >
              <h2 className="text-base font-extrabold">{t.addCategory}</h2>
              <input
                type="text"
                required
                value={catForm.nameTr}
                onChange={(e) => setCatForm({ ...catForm, nameTr: e.target.value })}
                placeholder="TR (Dolaplar)"
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <input
                type="text"
                value={catForm.nameRu}
                onChange={(e) => setCatForm({ ...catForm, nameRu: e.target.value })}
                placeholder="RU (Шкафы)"
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <input
                type="text"
                value={catForm.nameEn}
                onChange={(e) => setCatForm({ ...catForm, nameEn: e.target.value })}
                placeholder="EN (Wardrobes)"
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />

              <div>
                <label className="block text-xs font-bold mb-1">{t.categoryIcon}</label>
                <select
                  value={catForm.icon}
                  onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-xl border text-xs outline-none ${
                    isDark
                      ? 'bg-[#000000] border-[#1A1A1A] text-[#DA3802]'
                      : 'bg-[#FFFFFF] border-neutral-200 text-[#111111]'
                  }`}
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic.id} value={ic.id}>
                      {ic.label}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="number"
                value={catForm.order}
                onChange={(e) => setCatForm({ ...catForm, order: e.target.value })}
                placeholder={t.categoryOrder}
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />

              <button
                type="submit"
                className="py-2.5 rounded-xl bg-[#DA3802] text-[#000000] font-extrabold text-sm"
              >
                {t.save}
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              {[...categories]
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((cat) => (
                  <div
                    key={cat.id}
                    className={`p-4 rounded-2xl border flex flex-col gap-2 ${
                      isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <CategoryVectorIcon name={cat.icon} className="w-8 h-8" />
                        <div>
                          <div className="text-sm font-extrabold">
                            {cat.names[lang] || cat.names.tr}
                          </div>
                          <div className="text-xs opacity-70">
                            #{cat.order} • {cat.names.tr} / {cat.names.ru} / {cat.names.en}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingCategoryId(cat.id);
                            setCatForm({
                              nameTr: cat.names.tr,
                              nameRu: cat.names.ru,
                              nameEn: cat.names.en,
                              icon: cat.icon,
                              order: cat.order,
                              active: cat.active,
                            });
                          }}
                          className={`p-2 rounded-lg border ${
                            isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                          }`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className={`p-2 rounded-lg border ${
                            isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {deleteCatConfirmId === cat.id && (
                      <div className="p-3 rounded-xl bg-[#DA3802] text-[#000000] text-xs font-bold flex items-center justify-between gap-2">
                        <span>{t.categoryDeleteWarn}</span>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="px-3 py-1 rounded bg-[#000000] text-[#DA3802] font-extrabold shrink-0"
                        >
                          {t.delete}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === 'promos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleAddPromo}
              className={`lg:col-span-5 p-5 rounded-2xl border flex flex-col gap-3.5 h-fit ${
                isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
              }`}
            >
              <h2 className="text-base font-extrabold">{t.addPromo}</h2>
              <input
                type="text"
                required
                value={promoForm.titleTr}
                onChange={(e) => setPromoForm({ ...promoForm, titleTr: e.target.value })}
                placeholder={t.promoTitleTr}
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <input
                type="text"
                value={promoForm.titleRu}
                onChange={(e) => setPromoForm({ ...promoForm, titleRu: e.target.value })}
                placeholder={t.promoTitleRu}
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <input
                type="text"
                value={promoForm.titleEn}
                onChange={(e) => setPromoForm({ ...promoForm, titleEn: e.target.value })}
                placeholder={t.promoTitleEn}
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <input
                type="text"
                value={promoForm.badge}
                onChange={(e) => setPromoForm({ ...promoForm, badge: e.target.value })}
                placeholder={t.promoDiscount}
                className={`px-3 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
              <button
                type="submit"
                className="py-2.5 rounded-xl bg-[#DA3802] text-[#000000] font-extrabold text-sm"
              >
                {t.save}
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              {promos.map((pr) => (
                <div
                  key={pr.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                    isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                  }`}
                >
                  <div>
                    <div className="text-sm font-extrabold">
                      {pr.titles[lang] || pr.titles.tr}
                    </div>
                    {pr.badge && <div className="text-xs font-bold opacity-75">{pr.badge}</div>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setPromos((prev) =>
                          prev.map((item) =>
                            item.id === pr.id ? { ...item, active: !item.active } : item
                          )
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                        pr.active
                          ? 'bg-[#DA3802] text-[#000000]'
                          : isDark
                          ? 'border border-[#1A1A1A]'
                          : 'border border-neutral-200'
                      }`}
                    >
                      {t.promoActive}
                    </button>
                    <button
                      onClick={() => setPromos((prev) => prev.filter((item) => item.id !== pr.id))}
                      className={`p-2 rounded-lg border ${
                        isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'contacts' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setContacts(contactForm);
              setContactSaved(true);
              setTimeout(() => setContactSaved(false), 2500);
            }}
            className={`max-w-xl p-6 rounded-2xl border flex flex-col gap-4 ${
              isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
            }`}
          >
            <div>
              <label className="block text-xs font-bold mb-1">Telefon 1</label>
              <input
                type="text"
                value={contactForm.phone1}
                onChange={(e) => setContactForm({ ...contactForm, phone1: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Telefon 2</label>
              <input
                type="text"
                value={contactForm.phone2}
                onChange={(e) => setContactForm({ ...contactForm, phone2: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Adres</label>
              <input
                type="text"
                value={contactForm.address}
                onChange={(e) => setContactForm({ ...contactForm, address: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  isDark ? 'bg-[#000000] border-[#1A1A1A]' : 'bg-[#FFFFFF] border-neutral-200'
                }`}
              />
            </div>

            <button
              type="submit"
              className="py-3 rounded-xl bg-[#DA3802] text-[#000000] font-extrabold text-sm"
            >
              {t.save}
            </button>
            {contactSaved && <div className="text-xs font-bold">{t.contactsUpdated}</div>}
          </form>
        )}

        {activeTab === 'security' && (
          <div
            className={`max-w-xl p-6 rounded-2xl border flex flex-col gap-5 ${
              isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
            }`}
          >
            <div className="text-sm flex flex-col gap-2">
              <div className="flex justify-between">
                <span className="opacity-75">Secret Pass Key:</span>
                <span className="font-mono font-extrabold">{securityConfig.accessKey}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-75">Admin PIN:</span>
                <span className="font-mono font-extrabold">{securityConfig.adminPin}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-75">Device Status:</span>
                <span className="font-mono font-extrabold">
                  {securityConfig.isRevoked ? 'REVOKED (is_revoked=true)' : 'ACTIVE (is_revoked=false)'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleDownloadKeyFile}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DA3802] text-[#000000] text-xs font-extrabold"
              >
                <Download className="w-4 h-4" />
                <span>{t.downloadKeyFile}</span>
              </button>

              <button
                onClick={() =>
                  setSecurityConfig((prev) => ({
                    ...prev,
                    allowedIp: prev.currentDetectedIp,
                  }))
                }
                className={`px-4 py-2.5 rounded-xl border text-xs font-bold ${
                  isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                }`}
              >
                {t.detectIpBtn}
              </button>

              <button
                onClick={() =>
                  setSecurityConfig((prev) => ({
                    ...prev,
                    isRevoked: !prev.isRevoked,
                  }))
                }
                className={`px-4 py-2.5 rounded-xl border text-xs font-bold ${
                  isDark ? 'border-[#1A1A1A]' : 'border-neutral-200'
                }`}
              >
                {securityConfig.isRevoked ? t.restoreDevice : t.revokeDevice}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}