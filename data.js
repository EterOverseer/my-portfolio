/* ข้อมูลทั้งหมดของ resume อยู่ไฟล์นี้ไฟล์เดียว แก้ที่นี่ หน้าเว็บเปลี่ยนตาม */
const RESUME = {
  handle: 'EterOverseer',
  github: 'EterOverseer',
  photo: 'pic/ProfilePic.jpg',
  roles: ['IoT Developer', 'IT Support', 'Vibe Coder'],
  showSalary: false, // เปลี่ยนเป็น true ถ้าอยากแสดงเงินเดือนในประวัติงาน

  contacts: [
    { key: 'github', color: '#6e40c9', label: 'GitHub', text: 'github.com/EterOverseer', url: 'https://github.com/EterOverseer' },
    { key: 'facebook', color: '#1877f2', label: 'Facebook', text: 'facebook.com/ferm.dra…', url: 'https://www.facebook.com/ferm.dra.kxn.si.ri.khxn.ne.khchan' },
    { key: 'line', color: '#00b900', label: 'Line', text: 'line.me/ti/p/F8rfvDc4aN', url: 'https://line.me/ti/p/F8rfvDc4aN' },
    { key: 'tel', color: '#22c55e', label: 'Tel', text: '066-132-6968', url: 'tel:0661326968' },
    { key: 'email', color: '#ea4335', label: 'Email', text: 'fz.eteroverseer@gmail.com', url: 'mailto:fz.eteroverseer@gmail.com' }
  ],

  skills: ['Linux · Arch', 'Game Seller', 'Arduino', 'n8n', 'MariaDB', 'CasaOS', 'VSCode', 'IoT', 'GitHub'],
  tools: ['Arch Linux', 'C', 'AI', 'Arduino / MCU', 'VSCode', 'GitHub', 'n8n', 'MariaDB', 'CasaOS', 'IoT', 'IT Support'],

  stats: [
    { value: '3.81', en: 'GPA', th: 'เกรดเฉลี่ย' },
    { value: '4', en: 'IoT competitions', th: 'การแข่งขัน IoT' },
    { value: '12', en: 'Engineering contests', th: 'การแข่งขันด้านวิศวกรรม' }
    // ช่อง "ประสบการณ์ทำงาน" นับจาก works ให้อัตโนมัติ
  ],

  works: [
    {
      tag: 'IT Support', en: 'Mahakit Rubber Co., Ltd', th: 'บริษัท มหากิจรับเบอร์',
      role: { en: 'IT Support', th: 'IT Support' },
      desc: {
        en: 'Providing IT support and maintaining computer systems, network infrastructure, and related equipment within the organization.',
        th: 'ดูแลระบบคอมพิวเตอร์ เครือข่าย และอุปกรณ์ไอทีภายในองค์กร'
      },
      start: '2025-07-14', end: null, skills: ['IT Support'], url: 'https://mahakitrubberbands.com/'
    },
    {
      tag: 'Electrical / IoT Install', en: 'I-Tech Engineering Group', th: 'ไอเทค เอ็นจิเนียริ่ง กรุ๊ป',
      role: { en: 'Intern — Field Technician', th: 'นักศึกษาฝึกงาน — ช่างภาคสนาม' },
      desc: {
        en: 'Field installation work covering automated gates, solar cell systems, swimming pool systems, and Access Control systems.',
        th: 'ติดตั้งประตูรั้วอัตโนมัติ, โซล่าเซลล์, ระบบสระน้ำ และระบบ Access Control'
      },
      start: '2023-03-01', end: '2024-02-29', intern: true, skills: ['General Technician'],
      url: 'https://www.facebook.com/autometicgate/?locale=th_TH'
    },
    {
      tag: 'IT Support / Hardware', en: 'Sun General', th: 'ซัน เจนเนอรัล',
      role: { en: 'IT Support / IT Assistant', th: 'IT Support / IT Assistant' },
      desc: {
        en: 'Responsible for computer maintenance (Fix Condition), printer and scanner management.',
        th: 'รับผิดชอบซ่อมบำรุงคอมพิวเตอร์ ดูแลเครื่องพิมพ์และเครื่องสแกน'
      },
      start: '2022-03-01', end: '2022-06-30', salary: '14,000 ฿',
      skills: ['IT Support', 'Computer Repair', 'Etc...'], url: 'https://www.sungenn.com/'
    },
    {
      tag: 'Energy / Industrial IoT', en: 'Egco-Cogeneration Co., Ltd', th: 'เอ็กโก-โคเจนเนอเรชั่น จำกัด',
      role: { en: 'Vocational Trainee — Power Plant', th: 'นักศึกษาฝึกอาชีพ — โรงไฟฟ้า' },
      desc: {
        en: 'On-site training inside the power plant alongside supervisors. Studied production systems, industrial sensor types, and factory-floor operations.',
        th: 'ฝึกงานในโรงไฟฟ้า ศึกษาระบบการผลิตและ Sensor ต่างๆ ในโรงงานร่วมกับหัวหน้างาน'
      },
      start: '2020-05-01', end: '2021-09-30', intern: true, skills: ['Electrical Technician'],
      url: 'https://www.egco.com/en/home'
    }
  ],

  ui: {
    en: {
      nav: { home: 'Home', works: 'Works', source: 'Free Source', about: 'About Me' },
      name: 'Saharat Poonok',
      working: 'Working on: ',
      open: 'Open to new projects',
      desc: 'IT Support & IoT developer from Rayong. Electronics grad (GPA 3.81) who codes microcontrollers, builds automation workflows, and fixes computers. 4× IoT competitor — always learning, always adapting.',
      works: 'Work history', about: 'About me', tools: 'Skills & tech stack', bio: 'Bio', source: 'Free source',
      sourceDesc: 'Tools, scripts & assets — more coming soon when I upload them!',
      sourceFail: 'See all repositories on GitHub', loading: 'Loading repositories…', noDesc: 'No description',
      bioText: 'Electronics grad (GPA 3.81) from Bankhai Technical College with a strong lean toward Programming & IT. Experienced in IT Support, microcontroller coding (C, Python, MicroPython), PLC data extraction via RS-232, and factory sensor systems. Competed in 4 IoT competitions including Hackatron 2023 & Future Innovation 2024, plus 12 Engineering contests since primary school. Always learning, always adapting.',
      info: [
        ['Education', 'ปวส. Electronics · GPA 3.81'], ['Institute', 'วิทยาลัยเทคนิคบ้านค่าย'],
        ['Focus', 'IT Support · IoT · Programming'], ['Preferred OS', 'Arch Linux · Windows'],
        ['Available', 'Within 7 days']
      ],
      workStat: 'Work experiences', present: 'Present', intern: 'Intern', copy: 'Copy', copied: 'Copied', socials: 'Contact & Socials', opening: 'Opening', inWord: 'in', close: '✕ close', mail: '✉ Open email', call: '📞 Call', tap: 'Tap to open',
      y: 'y', mo: 'mo', d: 'd'
    },
    th: {
      nav: { home: 'หน้าหลัก', works: 'ผลงาน', source: 'ซอร์สฟรี', about: 'เกี่ยวกับ' },
      name: 'สหรัฐ ภูนอก',
      working: 'กำลังทำ: ',
      open: 'พร้อมรับงานใหม่',
      desc: 'IT Support และนักพัฒนา IoT จากระยอง จบ ปวส. อิเล็กทรอนิกส์ เกรด 3.81 เขียนโปรแกรม Microcontroller สร้าง Automation และแก้ปัญหาคอมพิวเตอร์ เข้าแข่ง IoT 4 ครั้ง พร้อมเรียนรู้ พร้อมปรับตัวเสมอ',
      works: 'ประวัติการทำงาน', about: 'เกี่ยวกับฉัน', tools: 'ทักษะและเครื่องมือ', bio: 'ประวัติ', source: 'แหล่งข้อมูลฟรี',
      sourceDesc: 'เครื่องมือ สคริปต์ และไฟล์ต่างๆ จะเพิ่มขึ้นเรื่อยๆ',
      sourceFail: 'ดู repository ทั้งหมดบน GitHub', loading: 'กำลังโหลด repository…', noDesc: 'ยังไม่มีคำอธิบาย',
      bioText: 'จบ ปวส. อิเล็กทรอนิกส์ (เกรด 3.81) จากวิทยาลัยเทคนิคบ้านค่าย ถนัดสายวิเคราะห์ Programming และ IT เขียนโปรแกรม Microcontroller ด้วย HTML, CSS, JS, C และมีความรู้ด้าน Factory Sensor กับการวิเคราะห์ปัญหาคอมพิวเตอร์ เคยแข่ง IoT 4 ครั้ง รวมถึง Hackatron 2023 และ Future Innovation 2024 และแข่งด้านวิศวกรรม 12 ครั้งตั้งแต่ประถม พร้อมเรียนรู้และปรับตัวเสมอ',
      info: [
        ['การศึกษา', 'ปวส. อิเล็กทรอนิกส์ · เกรด 3.81'], ['สถานศึกษา', 'วิทยาลัยเทคนิคบ้านค่าย'],
        ['ความถนัด', 'IT Support · IoT · Programming'], ['ระบบปฏิบัติการโปรด', 'Arch Linux · Windows'],
        ['เริ่มงานได้', 'ภายใน 7 วัน']
      ],
      workStat: 'ประสบการณ์ทำงาน', present: 'ปัจจุบัน', intern: 'ฝึกงาน', copy: 'คัดลอก', copied: 'คัดลอกแล้ว', socials: 'ติดต่อ & โซเชียล', opening: 'กำลังเปิด', inWord: 'ใน', close: '✕ ปิด', mail: '✉ เปิดอีเมล', call: '📞 โทร', tap: 'แตะเพื่อเปิด',
      y: ' ปี', mo: ' เดือน', d: ' วัน'
    }
  }
};
