// Privacy policy copy (/privacy, /en/privacy). It describes what the code
// actually does, so keep it in sync when any of these change:
//  - form and quiz fields: components/LeadForm, components/quiz/Quiz, api/leads
//  - visit log, cookies: middleware.ts, lib/telegram.ts, lib/geo.ts
//  - third-party scripts: components/RootDocument.tsx (and the GTM container)
//  - image proxy: lib/image-loader.js
// Bump UPDATED together with any change of substance.

export const PRIVACY_UPDATED = '2026-12-29';

export type PrivacyItem = { term?: string; text: string };
export type PrivacyBlock =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: PrivacyItem[] }
  | { type: 'contacts' };
export type PrivacySection = { title: string; blocks: PrivacyBlock[] };
export type PrivacyCopy = {
  title: string;
  description: string;
  updated: string;
  lede: string;
  labels: { address: string; email: string; phone: string };
  sections: PrivacySection[];
};

const uk: PrivacyCopy = {
  title: 'Політика конфіденційності',
  description: 'Які дані збирає сайт bureau X, навіщо вони потрібні, кому передаються та як їх видалити.',
  updated: 'Редакція від',
  lede: 'Тут пояснюємо, які дані збирає сайт bureaux.com.ua, навіщо вони нам, які сервіси їх отримують і як попросити їх видалити.',
  labels: { address: 'Адреса', email: 'Email', phone: 'Телефон' },
  sections: [
    {
      title: 'Хто відповідає за ваші дані',
      blocks: [
        {
          type: 'p',
          text: 'За персональні дані, зібрані на сайті, відповідає фізична особа-підприємець Руденко Іван Денисович (бюро bureau X). У законі це називається «володілець персональних даних». З будь-яким питанням про свої дані звертайтеся сюди:',
        },
        { type: 'contacts' },
        {
          type: 'p',
          text: 'Ця політика стосується сайту. Листування в Instagram, Telegram чи Viber відбувається ще й за правилами цих сервісів.',
        },
      ],
    },
    {
      title: 'Які дані ми отримуємо',
      blocks: [
        { type: 'h3', text: 'Коли ви надсилаєте заявку' },
        {
          type: 'p',
          text: 'У формах ви вказуєте ім’я та телефон, а за бажанням і email. У квізі додаються відповіді про об’єкт: тип нерухомості, послуга, площа, етап, розташування, бюджет, побажання та зручний спосіб зв’язку. Разом із заявкою ми зберігаємо рекламний канал і кампанію, з яких ви прийшли. У сповіщенні про заявку також бачимо приблизне місто й країну за IP-адресою та сторінку, з якої її надіслано.',
        },
        {
          type: 'p',
          text: 'Будь ласка, не пишіть у побажаннях відомостей про здоров’я, документи чи платіжні картки: для розрахунку вони не потрібні.',
        },
        { type: 'h3', text: 'Коли ви просто відвідуєте сайт' },
        {
          type: 'p',
          text: 'Сайт веде журнал візитів. У ньому є IP-адреса, приблизне місто й країна, інтернет-провайдер, пристрій, операційна система, браузер, мова, звідки ви прийшли, рекламна кампанія, відкрита сторінка й час.',
        },
        {
          type: 'p',
          text: 'Окремо ми рахуємо час на сторінці, глибину прокрутки, натискання кнопок, пройдені кроки квізу та відповіді у спливному вікні. У цих записах немає ні імені, ні IP-адреси. Якщо сторінка дала збій, ми отримуємо текст помилки й адресу сторінки.',
        },
        { type: 'h3', text: 'Коли ви відкриваєте комерційну пропозицію' },
        {
          type: 'p',
          text: 'Пропозиція відкривається за окремим посиланням без пароля. На сторінці є ім’я, параметри об’єкта й вартість, тому діліться посиланням лише з тими, кому хочете її показати. Ми бачимо, коли пропозицію відкрили, скільки часу переглядали, до якого місця догортали та які кнопки натиснули.',
        },
        { type: 'h3', text: 'Коли ви реєструєтеся в особистому кабінеті' },
        {
          type: 'p',
          text: 'Ми зберігаємо ім’я, email, телефон, тип і опис проєкту, а далі матеріали проєкту, ваші погодження та правки. Сам пароль ми не зберігаємо, лише його хеш, з якого пароль не прочитати.',
        },
      ],
    },
    {
      title: 'Навіщо нам ці дані та на якій підставі',
      blocks: [
        {
          type: 'ul',
          items: [
            { term: 'Відповісти на заявку, порахувати вартість і підготувати пропозицію.', text: 'Підстава: ваша згода, яку ви даєте, надсилаючи форму, та підготовка до договору на ваш запит.' },
            { term: 'Вести проєкт в особистому кабінеті.', text: 'Підстава: укладення та виконання договору з вами.' },
            { term: 'Розуміти, як працюють сайт і реклама, та захищати форми від спаму.', text: 'Підстава: наш законний інтерес. Ви можете заперечити проти такої обробки.' },
          ],
        },
        {
          type: 'p',
          text: 'Орієнтовну вартість у квізі сайт рахує автоматично за послугою та площею. Це підказка, а не рішення щодо вас: остаточну ціну визначає людина після розмови.',
        },
      ],
    },
    {
      title: 'Хто ще отримує дані',
      blocks: [
        { type: 'p', text: 'Заявки бачать працівники бюро, які з ними працюють. Крім того, сайт користується такими сервісами:' },
        {
          type: 'ul',
          items: [
            { term: 'Vercel:', text: 'хостинг сайту та знеособлена статистика відвідувань.' },
            { term: 'Supabase:', text: 'база даних із заявками, кабінетами та журналом візитів. Сервери розташовані у Швейцарії.' },
            { term: 'Telegram:', text: 'сповіщення про заявки, пропозиції та візити надходять у робочі чати бюро.' },
            { term: 'Google (Analytics, Ads, Tag Manager):', text: 'статистика відвідувань і результати реклами.' },
            { term: 'Meta (Pixel):', text: 'результати реклами у Facebook та Instagram. Pixel може зчитувати ім’я, телефон та email, введені у форму, і передавати їх Meta в захешованому вигляді, щоб зіставити заявку з рекламою.' },
            { term: 'Microsoft Clarity:', text: 'записи дій на сторінці, тобто рухи, натискання та прокрутка. Те, що ви вводите в поля форм, у записах приховано.' },
            { term: 'ipwho.is:', text: 'визначає місто, країну та провайдера за IP-адресою.' },
            { term: 'wsrv.nl:', text: 'віддає вашому браузеру фотографії проєктів, тому бачить вашу IP-адресу.' },
          ],
        },
        {
          type: 'p',
          text: 'Частина цих сервісів обробляє дані за межами України, зокрема у Швейцарії та США. Надсилаючи форму, ви погоджуєтеся на передачу даних заявки цим сервісам.',
        },
      ],
    },
    {
      title: 'Файли cookie',
      blocks: [
        { type: 'p', text: 'Власні cookie сайту:' },
        {
          type: 'ul',
          items: [
            { term: 'bx_vid', text: '(1 рік) позначає, що ви вже були на сайті. Особистого номера в ньому немає.' },
            { term: 'bx_visit_sid', text: '(30 хвилин) не дає порахувати один візит двічі.' },
            { term: 'bx_src і bx_cmp', text: '(30 днів) зберігають рекламний канал і кампанію, з яких ви прийшли.' },
            { term: 'bx_client', text: '(30 днів) утримує вхід в особистий кабінет.' },
            { term: 'NEXT_LOCALE', text: 'запам’ятовує мову сайту.' },
          ],
        },
        {
          type: 'p',
          text: 'У пам’яті браузера ми також позначаємо, що ви вже бачили спливне вікно або надіслали заявку, щоб не питати двічі.',
        },
        { type: 'p', text: 'Cookie лічильників:' },
        {
          type: 'ul',
          items: [
            { term: 'Google:', text: '_ga (2 роки) та cookie з назвою на _gcl_ (90 днів).' },
            { term: 'Meta:', text: '_fbp та _fbc.' },
            { term: 'Microsoft Clarity:', text: '_clck, _clsk та cookie самої Microsoft.' },
          ],
        },
        {
          type: 'p',
          text: 'Лічильники починають працювати, коли відкривається сторінка. Їхні cookie можна видалити або заборонити в налаштуваннях браузера. Без cookie не працюватиме лише вхід в особистий кабінет.',
        },
      ],
    },
    {
      title: 'Скільки ми зберігаємо дані',
      blocks: [
        {
          type: 'p',
          text: 'Заявки, пропозиції та кабінети зберігаємо, доки вони потрібні для роботи з вашим запитом або договором, а журнал візитів, доки він потрібен для статистики. Автоматичного видалення за розкладом немає, тож якщо хочете, щоб ми видалили ваші дані раніше, напишіть нам.',
        },
        {
          type: 'p',
          text: 'Microsoft Clarity зберігає записи 30 днів, а частину з них до 9 місяців. Строки Google і Meta визначають їхні правила та налаштування.',
        },
      ],
    },
    {
      title: 'Ваші права',
      blocks: [
        { type: 'p', text: 'За Законом України «Про захист персональних даних» ви можете:' },
        {
          type: 'ul',
          items: [
            { text: 'дізнатися, які ваші дані ми маємо, звідки вони, навіщо та кому передані, і безкоштовно отримати їх зміст;' },
            { text: 'вимагати виправити дані або видалити їх, якщо вони неточні чи обробляються незаконно;' },
            { text: 'заперечити проти обробки або обмежити її, коли даєте згоду;' },
            { text: 'відкликати згоду;' },
            { text: 'знати, як працює автоматична обробка, і бути захищеним від автоматичних рішень із правовими наслідками;' },
            { text: 'поскаржитися Уповноваженому Верховної Ради України з прав людини або до суду.' },
          ],
        },
        {
          type: 'p',
          text: 'Напишіть нам на email, указаний вище, і додайте телефон або адресу з заявки, щоб ми знайшли ваші дані. На запит про доступ відповімо не пізніше ніж за 30 календарних днів. Про виправлення чи видалення повідомимо протягом 10 робочих днів.',
        },
        {
          type: 'p',
          text: 'Якщо до вас застосовується GDPR або UK GDPR, ви також маєте право на обмеження обробки, на перенесення даних і на скаргу до наглядового органу своєї країни.',
        },
      ],
    },
    {
      title: 'Зміни',
      blocks: [
        { type: 'p', text: 'Коли сайт почне збирати інші дані або передавати їх іншим сервісам, ми оновимо цю сторінку й дату вгорі.' },
      ],
    },
  ],
};

const en: PrivacyCopy = {
  title: 'Privacy Policy',
  description: 'What data the bureau X website collects, why, which services receive it and how to have it deleted.',
  updated: 'Version of',
  lede: 'This page explains what data bureaux.com.ua collects, why we need it, which services receive it and how to ask us to delete it.',
  labels: { address: 'Address', email: 'Email', phone: 'Phone' },
  sections: [
    {
      title: 'Who is responsible for your data',
      blocks: [
        {
          type: 'p',
          text: 'The controller of the personal data collected on this website is Ivan Denysovych Rudenko, a sole proprietor (FOP) registered in Ukraine, trading as bureau X. For any question about your data, contact us here:',
        },
        { type: 'contacts' },
        {
          type: 'p',
          text: 'This policy covers the website. Conversations on Instagram, Telegram or Viber are also subject to the rules of those services.',
        },
      ],
    },
    {
      title: 'What data we receive',
      blocks: [
        { type: 'h3', text: 'When you send a request' },
        {
          type: 'p',
          text: 'In our forms you enter your name and phone number and, if you wish, your email. The quiz (in Ukrainian only) also asks about your project: property type, service, area, stage, location, budget, wishes and preferred way to be contacted. With the request we store the advertising channel and campaign that brought you here. The notification about your request also shows us your approximate city and country, based on your IP address, and the page you sent it from.',
        },
        {
          type: 'p',
          text: 'Please do not write about your health, identity documents or payment cards in the wishes field. We do not need them for an estimate.',
        },
        { type: 'h3', text: 'When you simply visit the website' },
        {
          type: 'p',
          text: 'The website keeps a visit log. It contains your IP address, approximate city and country, internet provider, device, operating system, browser, language, where you came from, the advertising campaign, the page opened and the time.',
        },
        {
          type: 'p',
          text: 'Separately, we count time on page, scroll depth, button clicks, quiz steps and answers in the pop-up. These records contain neither your name nor your IP address. If a page crashes, we receive the error text and the page address.',
        },
        { type: 'h3', text: 'When you open a commercial proposal' },
        {
          type: 'p',
          text: 'A proposal opens from its own link, without a password. The page shows a name, project details and a price, so share the link only with people you want to see it. We can see when the proposal was opened, how long it was viewed, how far it was scrolled and which buttons were clicked.',
        },
        { type: 'h3', text: 'When you register a client account' },
        {
          type: 'p',
          text: 'We store your name, email, phone number, project type and description, and later the project materials, your approvals and your change requests. We do not store the password itself, only a hash from which it cannot be read.',
        },
      ],
    },
    {
      title: 'Why we need the data and on what basis',
      blocks: [
        {
          type: 'ul',
          items: [
            { term: 'To answer your request, estimate the cost and prepare a proposal.', text: 'Basis: the consent you give by sending the form, and steps taken at your request before a contract.' },
            { term: 'To run your project in the client account.', text: 'Basis: concluding and performing a contract with you.' },
            { term: 'To understand how the website and our advertising work, and to protect the forms from spam.', text: 'Basis: our legitimate interest. You can object to this processing.' },
          ],
        },
        {
          type: 'p',
          text: 'The quiz calculates an indicative cost automatically from the service and the area. It is a hint and not a decision about you: a person sets the final price after talking to you.',
        },
      ],
    },
    {
      title: 'Who else receives the data',
      blocks: [
        { type: 'p', text: 'Requests are seen by the studio staff who work with them. The website also uses these services:' },
        {
          type: 'ul',
          items: [
            { term: 'Vercel:', text: 'website hosting and anonymised visit statistics.' },
            { term: 'Supabase:', text: 'the database with requests, client accounts and the visit log. The servers are in Switzerland.' },
            { term: 'Telegram:', text: 'notifications about requests, proposals and visits arrive in the studio’s work chats.' },
            { term: 'Google (Analytics, Ads, Tag Manager):', text: 'visit statistics and advertising results.' },
            { term: 'Meta (Pixel):', text: 'results of advertising on Facebook and Instagram. The Pixel may read the name, phone number and email entered in a form and send them to Meta in hashed form, to match a request with an ad.' },
            { term: 'Microsoft Clarity:', text: 'recordings of actions on the page, such as movements, clicks and scrolling. What you type into form fields is hidden in the recordings.' },
            { term: 'ipwho.is:', text: 'looks up the city, country and provider for an IP address.' },
            { term: 'wsrv.nl:', text: 'delivers project photos to your browser and therefore sees your IP address.' },
          ],
        },
        {
          type: 'p',
          text: 'Some of these services process data outside Ukraine, including in Switzerland and the United States. By sending a form you agree to the transfer of your request to these services.',
        },
      ],
    },
    {
      title: 'Cookies',
      blocks: [
        { type: 'p', text: 'The website’s own cookies:' },
        {
          type: 'ul',
          items: [
            { term: 'bx_vid', text: '(1 year) marks that you have been here before. It holds no personal identifier.' },
            { term: 'bx_visit_sid', text: '(30 minutes) keeps one visit from being counted twice.' },
            { term: 'bx_src and bx_cmp', text: '(30 days) store the advertising channel and campaign that brought you here.' },
            { term: 'bx_client', text: '(30 days) keeps you signed in to the client account.' },
            { term: 'NEXT_LOCALE', text: 'remembers the website language.' },
          ],
        },
        {
          type: 'p',
          text: 'We also mark in your browser’s storage that you have seen the pop-up or sent a request, so that we do not ask twice.',
        },
        { type: 'p', text: 'Analytics and advertising cookies:' },
        {
          type: 'ul',
          items: [
            { term: 'Google:', text: '_ga (2 years) and cookies whose names start with _gcl_ (90 days).' },
            { term: 'Meta:', text: '_fbp and _fbc.' },
            { term: 'Microsoft Clarity:', text: '_clck, _clsk and Microsoft’s own cookies.' },
          ],
        },
        {
          type: 'p',
          text: 'Analytics and advertising tools start when a page opens. You can delete or block their cookies in your browser settings. Without cookies, only signing in to the client account stops working.',
        },
      ],
    },
    {
      title: 'How long we keep the data',
      blocks: [
        {
          type: 'p',
          text: 'We keep requests, proposals and client accounts for as long as we need them for your request or contract, and the visit log for as long as we need it for statistics. Nothing is deleted automatically on a schedule, so if you want your data deleted sooner, write to us.',
        },
        {
          type: 'p',
          text: 'Microsoft Clarity keeps recordings for 30 days and some of them for up to 9 months. Google and Meta keep data according to their own rules and settings.',
        },
      ],
    },
    {
      title: 'Your rights',
      blocks: [
        { type: 'p', text: 'Under the Law of Ukraine “On Personal Data Protection” you can:' },
        {
          type: 'ul',
          items: [
            { text: 'find out what data we hold about you, where it came from, why we hold it and who received it, and get a copy free of charge;' },
            { text: 'ask us to correct your data, or to delete it if it is inaccurate or processed unlawfully;' },
            { text: 'object to the processing, or limit it when you give consent;' },
            { text: 'withdraw your consent;' },
            { text: 'know how automated processing works and be protected from automated decisions with legal effects;' },
            { text: 'complain to the Ukrainian Parliament Commissioner for Human Rights or to a court.' },
          ],
        },
        {
          type: 'p',
          text: 'Write to the email address above and include the phone number or email from your request, so that we can find your data. We will answer an access request within 30 calendar days and tell you about a correction or deletion within 10 working days.',
        },
        {
          type: 'p',
          text: 'If the GDPR or the UK GDPR applies to you, you also have the right to restrict processing, to receive your data in a portable form and to complain to the supervisory authority in your country.',
        },
      ],
    },
    {
      title: 'Changes',
      blocks: [
        { type: 'p', text: 'When the website starts collecting other data or passing it to other services, we will update this page and the date at the top.' },
      ],
    },
  ],
};

export function privacyCopy(locale: string): PrivacyCopy {
  return locale === 'en' ? en : uk;
}
