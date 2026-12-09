/* ar.js — CYSD Annual Report 2025–26, e-version (prototype)
 *
 * Counters, the district map, the framework wheel, the funds flow, the
 * spending bars and the story reader. No libraries.
 */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var inr = function (n, d) { return n.toLocaleString('en-IN', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };

  function svgEl(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }

  /* ── theme ───────────────────────────────────────── */
  $('#theme').addEventListener('click', function () {
    var root = document.documentElement;
    var cur = root.getAttribute('data-theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('ar-theme', next); } catch (e) {}
  });

  /* ── contents panel ── */
  var toc = $('#toc');
  if (toc && toc.showModal) {
    $('#toc-btn').addEventListener('click', function () { toc.showModal(); });
    $('#toc-close').addEventListener('click', function () { toc.close(); });
    toc.addEventListener('click', function (e) {
      if (e.target === toc || e.target.closest('a')) toc.close();
    });
  }

  /* ── pause the moving pictures (remembered for this reader) ── */
  var motionBtn = $('#motion');
  function setStill(on) {
    document.documentElement.classList.toggle('still', on);
    motionBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    motionBtn.setAttribute('aria-label', on ? 'Play the moving pictures' : 'Pause the moving pictures');
  }
  try { if (localStorage.getItem('ar-still') === '1') setStill(true); } catch (e) {}
  motionBtn.addEventListener('click', function () {
    var on = !document.documentElement.classList.contains('still');
    setStill(on);
    try { localStorage.setItem('ar-still', on ? '1' : '0'); } catch (e) {}
  });

  /* ── reading progress and the current section in the menu ── */
  var bar = $('#progress');
  var topBar = $('.bar');
  var navLinks = $$('.nav a');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  function onScroll() {
    var h = document.documentElement;
    var p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.width = (p * 100).toFixed(1) + '%';
    topBar.classList.toggle('is-scrolled', h.scrollTop > 24);
    var cur = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < 140) cur = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── things that animate once they come into view ── */
  function countUp(el) {
    var to = +el.getAttribute('data-count');
    var plus = el.hasAttribute('data-plus') ? '+' : '';
    if (still) { el.textContent = inr(to) + plus; return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      el.textContent = inr(Math.round(to * e)) + (k === 1 ? plus : '');
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      if (el.hasAttribute('data-count')) countUp(el);
      el.classList.add('in');
      if (el._onIn) el._onIn();
      io.unobserve(el);
    });
  }, { threshold: 0.35 });
  $$('[data-count], .ring, .clubs').forEach(function (el) { io.observe(el); });

  /* ── journey arrows ──────────────────────────────── */
  var tl = $('#timeline');
  $$('[data-scroll]').forEach(function (b) {
    b.addEventListener('click', function () {
      tl.scrollBy({ left: +b.getAttribute('data-scroll') * 340, behavior: still ? 'auto' : 'smooth' });
    });
  });

  /* ── stories ─────────────────────────────────────── */
  var STORIES = {
    subhadra: {
      kicker: 'From Homemaker To Change Maker', title: 'The Rise of Subhadra Nayak',
      place: 'Barbil Gram Panchayat, Kendujhar', district: 'Kendujhar', photo: 'Photo · Subhadra Nayak',
      body: [
        'Before 2019, Subhadra Nayak was a homemaker in Barbil Gram Panchayat, closely witnessing her community\'s everyday struggles with poor connectivity, limited infrastructure, water scarcity, and lack of access to social security. Elected Sarpanch in 2019 and re-elected in 2022, she converted these lived experiences into a governance agenda focused on the most vulnerable.',
        'Under her leadership, pension coverage expanded from <b>250 to 750 beneficiaries</b> through persistent follow-up; roads network were improved, tap water reached households, and ponds were developed to strengthen local resources. A market complex and weekly haats boosted local livelihoods while strengthening Panchayat revenue, and her vision of a \'Clean and Green Gram Panchayat\' improved sanitation and earned district-level recognition.',
        'Supported by CYSD under the PRAGATI project initiative, Subhadra strengthened her confidence and governance skills, emerging as a compassionate, informed, and empowered grassroots leader -- a reminder that when local leadership is rooted in commitment and community understanding, transformation follows.'
      ]
    },
    burdipada: {
      kicker: 'Story', title: 'Collective Responsibility in Action',
      place: 'Burdipada, Balangir', district: 'Balangir', photo: 'The bathing ghat at Burdipada village, where a staircase and changing room has become a reality.',
      body: [
        'For several years, women, elderly residents, and children in Burdipada village used a common bathing ghat without a safe staircase or a private changing space for women and girls. While the inconvenience affected many, the issue remained unresolved because it was viewed as an individual hardship rather than a shared community concern.',
        'Through CYSD-supported community mobilisation processes, Self-Help Group (SHG) members began participating more actively in village institutions and developed greater confidence to raise collective issues. Inspired by these values of shared responsibility and inclusive leadership, Sasmita Kabat, a 22-year-old SHG member, brought together <b>40 women</b> to discuss the problem and present it collectively before the Gram Sabha. Rather than seeking an individual solution, the women demonstrated collective ownership by advocating for a facility that would benefit the entire village, particularly women, elderly residents, and adolescent girls.',
        'Recognising the collective demand, the Gram Panchayat sanctioned <b>₹4,00,000</b> under the Viksit Gaon Viksit Odisha scheme to construct a staircase and changing room at the bathing ghat.',
        'Beyond the physical infrastructure created, the experience strengthened community confidence that inclusive participation, respect for local institutions, and collective action can effectively address common challenges. It also reinforced the role of women as respected community leaders who contribute to village development through dialogue, collaboration, and shared responsibility.'
      ]
    },
    bachhajujhha: {
      kicker: 'Bachhajujhha Village', title: 'SHG Members Secure the Closure of Five Alcohol Shops',
      place: 'Bachhajujhha Village', district: null, photo: 'SHG members of Bachhajujhha village in a meeting to plan their campaign against alcohol shops.',
      body: [
        'Following a CYSD training on women\'s empowerment, leadership, and community development, two SHG members in Bachhajujhha village, Sujata Kharsel and Reena Nag, decided to act on the effects of alcohol consumption in their community.',
        'As CLF president and secretary respectively, they called a meeting of 70 to 80 SHG members from <b>11 groups</b> in March 2025 to discuss a plan: enlist the support of ward members and elders, approach shop owners directly, and raise awareness in the village about the social and family costs of alcohol use.',
        'Members visited all five alcohol shops in the village and, after initial resistance from owners, secured the closure of <b>all five</b> through sustained, peaceful engagement. Villagers reported a reduction in family disputes and improved household savings following the closures, and CYSD reports that SHGs in neighbouring villages have since expressed interest in following the same approach.'
      ]
    },
    kolnara: {
      kicker: 'Story', title: 'Community Leaders Help 601 MGNREGA Beneficiaries Resolve Digital Payment Failures',
      place: 'Kolnara, Rayagada', district: 'Rayagada', photo: 'Community leaders accompany beneficiaries to a bank branch in Kolnara Block for NPCI seeding.',
      body: [
        'Beneficiaries across Kolnara Block were facing repeated payment failures under pensions, MGNREGA wages, scholarships, and PM-KISAN, as their Aadhaar-seeded bank accounts had not been correctly linked with the NPCI (National Payment Corporation of India) mapper required for Direct Benefit Transfers.',
        'At the request of the Block Administration, CYSD mobilised its network of trained community leaders to address the issue at the household level. Of nearly 100 trained leaders in the block, <b>28 took up the task across 41 villages</b>, conducting door-to-door visits, guiding villagers through the linkage procedure, and coordinating directly with bank officials, with particular attention to elderly and tribal households.',
        'Through this sustained, coordinated effort, <b>601 beneficiaries</b> were successfully linked with the NPCI mapper, restoring their access to welfare payments and strengthening community understanding of digital financial systems in the process.'
      ]
    },
    jena: {
      kicker: 'Story of a Young Community Leader', title: 'Making Public Service Accessible',
      place: 'Purunapani Village, Boipariguda', district: 'Koraput', photo: 'Jena Golari assists villagers at his digital service centre in Chipakur.',
      body: [
        'Villagers in Purunapani, under Chipakur Gram Panchayat, previously had to travel nearly 30 kilometres to Boipariguda for basic government and online services, often returning without completing the process due to technical failures, leaving many eligible beneficiaries excluded from welfare schemes.',
        'Jena Golari, a 25-year-old graduate selected as a community leader, was trained on government portals covering caste, income, and residence certificates, farmer registration, Aadhaar services, PAN applications, ration cards, and pension schemes. With continuing mentorship, he set up a small digital service centre at Chipakur, in front of the Panchayat office, offering these services locally at low or no cost.',
        'The centre has linked an estimated <b>500 to 1,000 beneficiaries</b> with government entitlements over the past year, while also providing Jena with a sustainable source of income, an outcome that combines last-mile service delivery with local livelihood creation.'
      ]
    }
  };

  STORIES.buddamma = {
    kicker: 'Community paramedics bring healthcare to the doorstep', title: 'Care at home for N. Buddamma',
    place: 'Sikharchandi Slum, Bhubaneswar', district: 'Khordha', photo: 'Photo \u00B7 community paramedics',
    body: [
      'N. Buddamma, an 80-year-old resident of the Sikharchandi slum in Bhubaneswar, lived alone without family support. Owing to age and isolation, she rarely visited medical facilities and remained unaware of her dangerously high blood pressure, which worsened over time without treatment or monitoring.',
      'Under the Health &amp; Wellbeing of the Marginalised Urban Community Health project, <b>four young women</b> from the slum were trained as community paramedics to deliver basic healthcare within their own neighbourhood. They supported Buddamma through regular home visits and personalised counselling, explained her condition in simple language, encouraged healthy daily practices, and accompanied her to medical check-ups to ensure proper consultation and medicine adherence.',
      'Though consistent home base care and monitoring the health status of Buddamma improved considerably, illustrating how doorstep health services, screenings, and basic home-based care can bring affordable healthcare to the most underprivileged urban communities.'
    ]
  };
  STORIES.takanbhata = {
    kicker: 'Closing the last-mile gap', title: 'A creche parents could trust',
    place: 'Takanbhata, Malkangiri (Shishughar)', district: 'Malkangiri', photo: 'Photo \u00B7 Takanbhata creche',
    body: [
      'The Takanbhata creche in Malkangiri district serves children from Takanbhata and neighbouring Kupuliguda village. Although located within one kilometre of both villages, regular attendance remained low, as many parents from Kupuliguda were concerned about children\u2019s safety, the distance to the centre, and had limited understanding of the services offered.',
      'In November 2025, community members and frontline workers came together to address these concerns. Parents agreed on a shared drop-off arrangement, exposure visits enabled families to observe the creche environment and interact with caregivers, and community meetings involving PRI members, ASHA workers, and Anganwadi Workers raised awareness on early childhood care, nutrition, and child safety.',
      'These collective efforts raised enrolment to <b>17 children</b> and average daily attendance from <b>10 to 15</b>, demonstrating that simple community-led solutions can overcome last-mile barriers and ensure that young children receive safe care, proper nutrition, and early learning opportunities close to home.'
    ]
  };

  /* chapter three, in the report's words */
  STORIES.kausalya = {
    kicker: 'Story', title: 'Journey Towards Prosperity',
    place: 'Titilagarh, Balangir', district: 'Balangir', photo: 'Photo · Kausalya Sunani and Bibekananda Chhatria',
    body: [
      'Kausalya Sunani and her husband Bibekananda Chhatria earlier depended on single-crop farming on their 1.05-acre plot, generating an annual income of only ₹60,000–70,000 amid market fluctuations, low productivity, and limited crop diversity.',
      'With technical guidance and continuous handholding from CYSD, the couple shifted to a diversified horticulture-based farming system designed for year-round production. Nearly half an acre is now covered with <b>100 grafted mango plants</b> of the Amrapali, Dasheri, and Neelam varieties, intercropped with grafted brinjal (VNR-212), grafted tomato, cucumber, cowpea, arhar, and drumstick.',
      'The mango orchard alone is expected to generate around ₹1 lakh annually, with vegetables and pulses projected to add ₹2.5–3 lakh, taking total annual income to <b>₹3.5–4 lakh</b>. Beyond earnings, the transformation has strengthened food security, soil health, climate resilience, and the family’s social standing.'
    ]
  };
  STORIES.goniput = {
    kicker: 'Shanti Sumati SHG, Goniput', title: 'Sustainable Goat Rearing through Ethno-Veterinary Practices',
    place: 'Goniput village, Boipariguda Block, Koraput', district: 'Koraput', photo: 'Photo · Shanti Sumati SHG, Goniput',
    body: [
      'Shanti Sumati Self-Help Group, comprising <b>10 women members</b> in Goniput village, Kollar GP, Boipariguda Block, Koraput district, took up collective goat rearing in response to uncertain seasonal income. With ₹50,000 from group savings and ₹1,00,000 from the ARD Department’s 30+2 Model Scheme, the group constructed a hygienic goat shed and procured 20 goat kids.',
      'High kid mortality from seasonal infections and the cost of veterinary care had threatened the venture’s viability, until CYSD introduced ethno-veterinary training. Members were trained to prepare neem-turmeric paste for skin infections, herbal dewormers, and local immunity boosters, reviving indigenous practices that had been falling out of use in the community.',
      'Disease incidence and kid mortality declined within months of the intervention. After eight to nine months of rearing, the SHG sold <b>14 goats for Rs. 70,000</b>, which CYSD cites as validation of low-cost, community-owned animal health management. CYSD reports that five neighbouring SHGs have since shown interest in adopting the model.'
    ]
  };
  STORIES.mushroom = {
    kicker: 'Mushroom Cultivation for Women’s Empowerment, Akash Ganga Producer Group', title: 'From Waste to Wealth',
    place: 'Akash Ganga Producer Group', district: null, photo: 'Photo · Akash Ganga Producer Group',
    body: [
      'In Akash Ganga Producer Group, agricultural waste that was earlier burned or discarded, namely paddy straw and crop residue, has become a source of income and nutrition through mushroom cultivation, supported technically and institutionally by CYSD.',
      'Starting with around <b>100 mushroom beds</b> in the first year under the leadership of Durgabhabani Singh, the group scaled to 500 beds in the second year, and to nearly <b>1,500 beds</b> by the third year, as confidence, skill, and market understanding increased. The model has since spread to 11 to 12 nearby Producer Groups, with 50 to 60 women farmers now engaged in mushroom cultivation across the cluster.',
      'In the most recent production cycle, around 1,500 mushroom beds generated an estimated collective income of Rs. 60,000 to Rs. 70,000, contributing to household food security, savings behaviour, and women’s role in financial decision-making. The group plans to scale marketing through the UANAT Producer Company in 2026–27 and to expand into value-added products such as dried mushrooms and pickles.'
    ]
  };
  STORIES.kauguda = {
    kicker: 'Kauguda Village, Dasmantpur', title: 'Irrigation Brings Success in Cultivation',
    place: 'Kauguda Village, Dasmantpur', district: 'Koraput', photo: 'Photo · micro-lift irrigation in Kauguda',
    body: [
      'Kauguda village, dependent almost entirely on rainfed paddy cultivation, had been constrained by water scarcity that limited farmers to a single cropping season and incomes of Rs. 40,000 to 50,000 a year. With support from ITDA Koraput and CYSD, and irrigation infrastructure provided by OAIC under Jalanidhi-II, <b>45 households</b> across 100 to 120 acres gained access to micro-lift irrigation.',
      'Malati Gadaba, a 37-year-old farmer and member of the Maa Patakhanda Producer Group, doubled her income to around <b>Rs. 4,00,000</b> by diversifying into vegetables, namely brinjal, tomato, chilli, watermelon, and strawberry, in addition to traditional paddy and millets. Farmers in the village now earn Rs. 3,00,000 to 4,00,000 annually from land that previously yielded only subsistence harvests, a gain well above the programme’s average income enhancement reported elsewhere in this section, reflecting Kauguda’s particularly favourable combination of assured irrigation and market access.',
      'Beyond irrigation, CYSD established market linkages with Raipur, Andhra Pradesh, and nearby semi-urban markets, and converged with the Agriculture and Horticulture Departments for mango plantation and Model Farm development, developing Kauguda as a model village for tribal Odisha.'
    ]
  };
  STORIES.padmini = {
    kicker: 'Kakrigumma Village, Laxmipur', title: 'Seed Money Sparks Padmini’s Entrepreneurial Transformation',
    place: 'Kakrigumma Village, Laxmipur', district: 'Koraput', photo: 'Photo · Padmini Muduli at her grocery store',
    body: [
      'At 22, Padmini Muduli of Kakrigumma village in Laxmipur block, Koraput district, struggled to support her family of three through irregular small-scale farming, with no steady secondary income, limited market access, and no formal credit support.',
      'Under the Mukhyamantri Janajati Jeevika Mission (MMJJM), she received <b>₹1,00,000</b> as seed support from the Government of Odisha, which she supplemented with ₹20,000 of her own savings to establish a small grocery store in her village. Training from ITDA, Koraput equipped her with business planning, bookkeeping, and financial management skills, and she adopted a point-of-sale system to manage transactions efficiently.',
      'Her store now earns around <b>₹15,000 per month</b>, ensuring stable income and improved living conditions -- a demonstration of how timely government support, structured mentoring, and field facilitation by CYSD can unlock entrepreneurial potential.'
    ]
  };

  /* chapter four, in the report's words */
  STORIES.banabihari = {
    kicker: 'Bharandia Village, Thakurmunda (SANKALP)', title: 'A Small Step Towards a Greener Future: Banabihari’s Shift from Chemical to Organic Farming',
    place: 'Bharandia Village, Thakurmunda', district: null, photo: 'Photo · Banabihari Nayak',
    body: [
      'Banabihari Nayak, a farmer from Bharandia village in Thakurmunda block, earlier relied heavily on chemical fertilisers to raise production. Buying fertilisers each season became a financial burden, while their excessive use steadily reduced the fertility and productivity of his farmland.',
      'Under the HDFC Parivartan project, CYSD organised an awareness meeting on organic farming and vermicomposting in the village, where farmers learned about the harmful effects of chemical fertilisers and the role of organic manure in improving soil fertility and reducing costs. Inspired by the training, Banabihari adopted vermicomposting using earthworms and locally available biodegradable waste.',
      'He now uses vermicompost regularly on his farmland, reducing dependence on costly chemical fertilisers, improving soil health, and lowering cultivation expenses -- and his journey is inspiring other farmers in the village to adopt eco-friendly practices.'
    ]
  };
  STORIES.siluan = {
    kicker: 'Maa Parbati Bio-Resource Centre, Titilagarh, Balangir (PRAYAS)', title: 'The Bio-Resource Centre Blueprint: Healing Siluan’s Soil',
    place: 'Siluan Gram Panchayat, Titilagarh, Balangir', district: 'Balangir', photo: 'Photo · Maa Parbati Bio-Resource Centre',
    body: [
      'In Siluan Gram Panchayat of Titilagarh tehsil, Balangir district, generations of chemical-intensive farming had hardened the soil, depleted beneficial microbes, and driven up cultivation costs even as crop resilience declined. Through community assessments under CYSD–PRAYAS, farmers articulated their desire to break free from market-bought chemical inputs and restore the health of their land, leading to the establishment of the Maa Parbati Bio-Resource Centre (BRC).',
      'The BRC was founded on 16 January 2026, when <b>twenty women</b> signed a collective pact to lead the village’s transition to natural farming. CYSD provided essential infrastructure -- fifteen 50-litre drums, ten HDPE vermibeds, measuring equipment, tarpaulins, and starter inputs of gram flour and jaggery -- while intensive capacity building covered three pillars: conceptual clarity on the BRC’s role in linking soil health with livelihoods; technical expertise in preparing Handikhata, Jeevamrut, Beejamrut, and botanical pesticides such as Neemastra and Agneyastra; and enterprise management covering production planning, costing, pricing, and financial record-keeping.',
      'Now functioning as a decentralised, women-led bio-input enterprise, the BRC follows a rigorous 12-week implementation roadmap (February–April) spanning establishment, expansion, stabilisation, and evaluation phases, and aims to serve <b>120–150 farmers</b> across eight neighbouring villages. A 10-acre Natural Farming Cluster has been established for standardised adoption and peer learning, and CYSD, as a Regional Council, is facilitating registration of these farmers under the Natural Farming Certification System (PGS) to secure transparency, traceability, and a premium for residue-free produce.',
      'Early results are visible: farmers report softer, cooler, more ‘alive’ soil, dependence on chemical inputs has dropped, and cultivation costs have fallen. As one farmer reflected, ‘We are no longer just feeding the plants; we are healing the mother who feeds us.’'
    ]
  };
  STORIES.julko = {
    kicker: 'Natural Farming, Narsikaipadar Village, Laxmipur', title: 'Green Dream of Julko Minyaka',
    place: 'Narsikaipadar Village, Laxmipur', district: 'Koraput', photo: 'Photo · Julko Minyaka',
    body: [
      'Julko Minyaka, a tribal farmer in Narsikaipadar village, had earlier farmed a plot that, in the view of fellow villagers, ‘would not grow without chemicals.’ Through CYSD’s natural farming programme, she adopted indigenous organic farming inputs, namely jeevamrit, beejamrit, neem-based pesticides, and mulching, prepared using cow dung, cow urine, and green manure.',
      'She now practises polycropping with ragi, maize, pigeon pea, cowpea, and seasonal vegetables, which has improved soil quality, reduced pest outbreaks, and ensured food and income through the year. She shares her experience at community gatherings, where she encourages other tribal women to adopt natural farming. As she put it, ‘Nature gives back what we give her, with care, not chemicals.’'
    ]
  };
  STORIES.kamalapadar = {
    kicker: 'Govindpalli Gram Panchayat, Malkangiri', title: 'Natural Farming Revives Agriculture in Kamalapadar',
    place: 'Govindpalli Gram Panchayat, Malkangiri', district: 'Malkangiri', photo: 'Photo · farmers of Kamalapadar',
    body: [
      'Kamalapadar village, home to <b>30 farming families</b> entirely dependent on agriculture, faced rising cultivation costs, declining soil fertility, and unpredictable yields that threatened household incomes and food security.',
      'A natural farming initiative was introduced with <b>20 farmers covering 10 acres</b> under a three-year village development plan. Farmers received practical training on natural farming techniques, promoted through collective learning, field demonstrations, and regular follow-up visits, while 15 varieties of indigenous seeds were promoted to reduce dependence on chemical fertilisers and pesticides.',
      'Farmers now report improved soil health, lower cultivation costs, and increased crop diversity, with traditional seed varieties strengthening local food systems and reducing production risk. All 30 households benefit directly or indirectly, making Kamalapadar a promising example of how natural farming can strengthen rural livelihoods while protecting the environment.'
    ]
  };
  STORIES.silipada = {
    kicker: 'Saharapada, Kendujhar', title: 'Women SHG Leads Millet Farming Through Bio-Inputs',
    place: 'Silipada village, Saharpada Block, Kendujhar', district: 'Kendujhar', photo: 'Photo · Maa Saraswati SHG, Silipada',
    body: [
      'The 10-member Maa Saraswati SHG of Silipada village, under Saharpada Block, Kendujhar has emerged as a model of women-led entrepreneurship by establishing a Bio-Input Centre that is transforming sustainable agriculture. With technical training, mentoring, and continuous handholding support from CYSD, the women strengthened their practical knowledge of preparing Jeevamrut, Beejamrut, Vermicompost, Panchagavya, Neem-based pesticides, and other bio-inputs for natural farming.',
      'Earlier, farmers in the village largely depended on chemical fertilizers and pesticides for millet and paddy cultivation during the Rabi season. Today, the SHG promotes affordable bio-inputs that have helped reduce pest attacks and improve soil health. As a result, nearly <b>40 farmers</b> in Silipada have adopted bio-input practices in millet and paddy cultivation, while around <b>350 farmers</b> have benefited through awareness programmes, demonstrations, and technical support.',
      'The SHG further strengthened its enterprise by signing an MoU with Shree Anna Abhiyan (2024–2026), receiving ₹30,000 to expand the Bio-Input Centre. The centre has generated nearly ₹15,400 in revenue, attracts farmers from nearby villages such as Udaypur and Kapundi, and has positioned the SHG members as trusted resource persons who now promote sustainable agriculture across neighboring Panchayats.'
    ]
  };

  /* chapter five, in the report's words */
  STORIES.kapundi = {
    kicker: 'Kapundi, Saharapada, Keonjhar', title: 'Women-Friendly Panchayat',
    place: 'Kapundi, Saharapada, Keonjhar', district: 'Kendujhar', photo: 'Photo · Kapundi Gram Panchayat',
    body: [
      'Kapundi Gram Panchayat has adopted an institutionally anchored approach to women-centred development. Its Women Resource Centre (WRC) and Mahila Sabha provide platforms where issues, ranging from child dropout and menstrual hygiene to alcoholism and domestic violence, are raised and routed into Gram Sabha planning.',
      'Outcomes include the re-enrolment of <b>three dropped-out children</b> through coordinated School Management Committee action, and the installation of sanitary vending machines benefiting nearly <b>200 adolescent girls</b>. Village-level entitlement camps have improved last-mile delivery of social security schemes, while livelihood promotion through SHGs and improved MGNREGS access have strengthened women’s economic agency.',
      'The Panchayat’s annual plan for the coming year includes a dedicated women’s changing room near the village pond, expanded WRC activities, continued entitlement camps, improved street lighting, and sustained campaigns against alcoholism and domestic violence.'
    ]
  };
  STORIES.dangapani = {
    kicker: 'Dangapani, Saleibeda Gram Panchayat', title: 'WRC Learning Centre Reduces Dropouts and Strengthens Foundational Learning',
    place: 'Dangapani, Saleibeda Gram Panchayat', district: null, photo: 'Photo · WRC Learning Centre, Dangapani',
    body: [
      'With strong leadership from members of the Women Resource Centre (WRC), a new Learning Centre has been inaugurated at Dangapani village under Saleibeda Gram Panchayat, reaffirming the Panchayat’s commitment to zero dropout and inclusive education rooted in a child’s mother tongue.',
      'Understanding the needs of the local tribal community, the WRC established the centre to support children at risk of dropping out. Community leader Janaki Purti is spearheading the effort, teaching <b>40 students</b> in their tribal Ho language and making lessons joyful, relatable, and culturally connected.',
      'The centre has created a safe and inclusive environment where children feel confident and motivated to continue schooling, and is already delivering visible impact by reducing dropout rates and strengthening foundational learning outcomes.'
    ]
  };
  STORIES.salimi = {
    kicker: 'How a Young Sarpanch Reimagined Governance in Salimi', title: 'From the Margins to a Model Panchayat',
    place: 'Salimi Gram Panchayat, Mathili block, Malkangiri', district: 'Malkangiri', photo: 'Community members at an infrastructure site in Salimi Gram Panchayat',
    body: [
      'Salimi Gram Panchayat lies in the forested terrain of Mathili block, Malkangiri district, a region long shaped by remoteness, left-wing extremism, and constrained access to education, livelihoods, and public services. Home to 6,850 people, predominantly from the Bhumiya, Koya, and Halba tribal communities, Salimi was for years better known for distress migration than opportunity.',
      'Bandhu Bhumiya, a young farmer from Padiarasi village who had discontinued his own education after high school, was elected Sarpanch in his early thirties with a resolve to change this. Through sustained follow-up with the education department, he secured a Government Senior Secondary School within the Panchayat, which admitted its first batch in 2024, and set up five Supplementary Learning Centres run by local youth volunteers to support over <b>100 dropout and first-generation learners</b>.',
      'On entitlements, the Panchayat organised targeted Aadhaar and entitlement camps that connected over <b>1,500 eligible persons</b> to pensions and social protection schemes, while prioritising MGNREGS employment to reduce distress migration. Bandhu also led a collective decision, taken with women-led community institutions, to ban alcohol consumption in Salimi, an initiative later replicated in the neighbouring Kiang Panchayat.',
      'A 2023 national summit exposure under Mission Samriddhi prompted Bandhu to explore Own Source Revenue (OSR). With technical support from CYSD on GPDP facilitation, CBO-Panchayat integration, and OSR planning, the Panchayat identified Ekagodi, a waterfall within the surrounding forest, as a potential local revenue source through a resource mapping exercise and Gram Sabha resolution. Over two years, the Panchayat invested <b>₹4.4 lakh</b> from State and Central Finance Commission and own-source funds to develop tourist infrastructure at the site, formally inaugurated on 31 January 2026. The Panchayat has since set an OSR target of <b>₹5,00,000</b> for 2026–27.'
    ]
  };

  var dlg = $('#story');
  var lastFocus = null;
  function openStory(id, push) {
    var s = STORIES[id];
    if (!s) return;
    $('#story-kicker').textContent = s.kicker;
    $('#story-title').textContent = s.title;
    $('#story-place').textContent = s.place;
    var cap = $('#story-ph');
    cap.textContent = /^Photo\s/.test(s.photo) ? '' : s.photo;
    cap.hidden = !cap.textContent;
    var art = $('#story-art'), cardPh = $('[data-story="' + id + '"] .ph');
    $$('img, svg', art).forEach(function (n) { art.removeChild(n); });
    if (cardPh && cardPh.dataset.photo) {
      /* the report's own photograph opens with the story */
      var im = document.createElement('img');
      im.src = cardPh.dataset.photo;
      im.alt = cardPh.dataset.alt || '';
      art.insertBefore(im, art.firstChild);
      art.classList.add('has-photo');
    } else {
      var pic = cardPh && $('svg', cardPh);
      if (pic) art.insertBefore(pic.cloneNode(true), art.firstChild);
      art.classList.toggle('has-photo', false);
    }
    $('#story-body').innerHTML = s.body.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    $('#story-copied').textContent = '';
    dlg.dataset.id = id;
    lastFocus = document.activeElement;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    if (push !== false) history.replaceState(null, '', '#story-' + id);
  }
  function closeStory() {
    if (dlg.open) dlg.close();
  }
  dlg.addEventListener('close', function () {
    if (location.hash.indexOf('#story-') === 0) history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus();
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('[data-close]')) closeStory();
  });
  $$('[data-story]').forEach(function (b) {
    b.addEventListener('click', function () { openStory(b.getAttribute('data-story')); });
  });
  $('#story-share').addEventListener('click', function () {
    var url = location.origin + location.pathname + '#story-' + dlg.dataset.id;
    var done = function () { $('#story-copied').textContent = 'Link copied'; };
    try {
      navigator.clipboard.writeText(url).then(done, function () { $('#story-copied').textContent = url; });
    } catch (e) { $('#story-copied').textContent = url; }
  });
  if (location.hash.indexOf('#story-') === 0) openStory(location.hash.slice(7), false);
  if (location.hash.indexOf('#centre-') === 0 && $('#centres')) {   // a link straight to one centre opens the list
    $('#centres').open = true;
    var deep = document.getElementById(location.hash.slice(1));
    if (deep) deep.scrollIntoView();
  }

  /* ── the district map ────────────────────────────── */
  /* Districts on the outreach map in the printed report. Names as in Orissa.geojson. */
  var WORK = ['Mayurbhanj', 'Kendujhar', 'Baleshwar', 'Balangir', 'Kendrapara', 'Kalahandi',
    'Jagatsinghapur', 'Nabarangapur', 'Khordha', 'Rayagada', 'Puri', 'Ganjam', 'Koraput', 'Malkangiri'];
  var NUDGE = { Khordha: [-22, -4], Jagatsinghapur: [34, -10], Puri: [6, 14], Kendrapara: [12, -2] };
  var PINS = { Kendujhar: ['subhadra', 'silipada', 'kapundi'], Balangir: ['burdipada', 'kausalya', 'siluan'], Rayagada: ['kolnara'], Koraput: ['jena', 'goniput', 'kauguda', 'padmini', 'julko'], Khordha: ['buddamma'], Malkangiri: ['takanbhata', 'kamalapadar', 'salimi'] };

  /* resource centres, read from the list on the page */
  var CENTRES = {};
  $$('.centre[data-district]').forEach(function (c) {
    var d = c.getAttribute('data-district');
    (CENTRES[d] = CENTRES[d] || []).push({ id: c.id, name: $('h4', c).textContent });
  });
  function drawMap(geo) {
    var svg = $('#map');
    var feats = geo.features;
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    var k = Math.cos(20.5 * Math.PI / 180);
    function each(geom, fn) {
      var polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
      polys.forEach(function (poly) { poly.forEach(function (ring) { fn(ring); }); });
    }
    feats.forEach(function (f) {
      each(f.geometry, function (ring) {
        ring.forEach(function (c) {
          var x = c[0] * k, y = -c[1];
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        });
      });
    });
    var W = 600, s = W / (maxX - minX), H = Math.round((maxY - minY) * s);
    svg.setAttribute('viewBox', '-10 -10 ' + (W + 20) + ' ' + (H + 20));
    function px(c) { return [((c[0] * k - minX) * s), ((-c[1] - minY) * s)]; }

    var gShapes = svgEl('g', {}, svg), gTop = svgEl('g', {}, svg);
    feats.forEach(function (f) {
      var name = f.properties.Dist_Name;
      var d = '', sx = 0, sy = 0, n = 0;
      each(f.geometry, function (ring) {
        var step = Math.max(1, Math.floor(ring.length / 400));
        for (var i = 0; i < ring.length; i += step) {
          var p = px(ring[i]);
          d += (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
          sx += p[0]; sy += p[1]; n++;
        }
        d += 'Z';
      });
      var on = WORK.indexOf(name) > -1;
      var path = svgEl('path', { d: d, 'class': on ? 'on' : '' }, gShapes);
      var t = svgEl('title', {}, path); t.textContent = name;
      if (!on) return;
      path.setAttribute('tabindex', '0');
      path.setAttribute('role', 'button');
      path.setAttribute('aria-label', name + (PINS[name] ? ', has stories' : '') + (CENTRES[name] ? ', has a resource centre' : ''));
      var cx = sx / n, cy = sy / n;
      var nd = NUDGE[name] || [0, 0];   // small coastal districts sit close together
      var lbl = svgEl('text', { x: (cx + nd[0]).toFixed(1), y: (cy + nd[1] + (PINS[name] ? 18 : 4)).toFixed(1), 'class': 'lbl', 'text-anchor': 'middle' }, gTop);
      lbl.textContent = name;
      if (PINS[name]) {   // a small sun marks a district with stories
        svgEl('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 6, 'class': 'pin' }, gTop);
        for (var q = 0; q < 10; q++) {
          var qa = q * Math.PI / 5;
          svgEl('line', { x1: (cx + 9 * Math.cos(qa)).toFixed(1), y1: (cy + 9 * Math.sin(qa)).toFixed(1), x2: (cx + 13 * Math.cos(qa)).toFixed(1), y2: (cy + 13 * Math.sin(qa)).toFixed(1), 'class': 'pin-ray' }, gTop);
        }
      }
      if (CENTRES[name]) {   // a small house marks a district with a resource centre
        var hx = cx + (PINS[name] ? -22 : 0) + nd[0], hy = cy - (PINS[name] ? 2 : 16) + nd[1];
        svgEl('path', { d: 'M' + (hx - 6) + ' ' + (hy + 6) + 'V' + (hy - 1) + 'L' + hx + ' ' + (hy - 7) + 'L' + (hx + 6) + ' ' + (hy - 1) + 'V' + (hy + 6) + 'Z', 'class': 'home' }, gTop);
      }
      var pick = function () {
        $$('#map path.sel').forEach(function (p) { p.classList.remove('sel'); });
        path.classList.add('sel');
        showDistrict(name);
      };
      path.addEventListener('click', pick);
      path.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
  }
  function showDistrict(name) {
    var card = $('#district-card');
    var ids = PINS[name] || [];
    var html = '<p class="label">CYSD programme district</p><h3>' + name + '</h3>';
    if (ids.length) {
      html += '<p class="muted">Stories from this district:</p><ul>' + ids.map(function (id) {
        return '<li><button type="button" data-open="' + id + '">' + STORIES[id].title + ' →</button></li>';
      }).join('') + '</ul>';
    } else {
      html += '<p class="muted">Stories from ' + name + ' appear in the other chapters of the complete e-report.</p>';
    }
    var cs = CENTRES[name] || [];
    if (cs.length) {
      html += '<p class="muted">Resource centres in this district:</p><ul>' + cs.map(function (c) {
        return '<li><a href="#' + c.id + '" data-centre="' + c.id + '">' + c.name + ' →</a></li>';
      }).join('') + '</ul>';
    }
    card.innerHTML = html;
    $$('[data-centre]', card).forEach(function (a) {
      a.addEventListener('click', function () {
        var t = document.getElementById(a.getAttribute('data-centre'));
        var list = document.getElementById('centres');
        if (list) list.open = true;   // the list is folded until someone opens it
        if (t) { t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }
      });
    });
    $$('[data-open]', card).forEach(function (b) {
      b.addEventListener('click', function () { openStory(b.getAttribute('data-open')); });
    });
  }
  fetch('Orissa.geojson').then(function (r) { return r.json(); }).then(drawMap).catch(function () {
    $('#map').outerHTML = '<p class="muted">The map could not load.</p>';
  });

  /* ── framework wheel ─────────────────────────────── */
  var PILLARS = [
    { id: 'personal', name: ['Personal'], c: '--personal' },
    { id: 'social', name: ['Social'], c: '--social' },
    { id: 'economic', name: ['Economic'], c: '--economic' },
    { id: 'ecological', name: ['Ecological'], c: '--ecological' },
    { id: 'institutional', name: ['Institutional'], c: '--institutional' }
  ];
  (function wheel() {
    var svg = $('#wheel'), cx = 220, cy = 220, R = 205, r = 92;
    var css = getComputedStyle(document.documentElement);
    var segs = [];
    function pt(rad, a) { return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; }
    PILLARS.forEach(function (p, i) {
      var a0 = -Math.PI / 2 + i * 2 * Math.PI / 5 + 0.01, a1 = a0 + 2 * Math.PI / 5 - 0.02;
      var o0 = pt(R, a0), o1 = pt(R, a1), i1 = pt(r, a1), i0 = pt(r, a0);
      var g = svgEl('g', { 'class': 'seg', tabindex: '0', role: 'button', 'aria-label': p.name[0] + ' Development' }, svg);
      svgEl('path', {
        d: 'M' + o0 + 'A' + R + ' ' + R + ' 0 0 1 ' + o1 + 'L' + i1 + 'A' + r + ' ' + r + ' 0 0 0 ' + i0 + 'Z',
        style: 'fill:var(' + p.c + ')'
      }, g);
      var m = pt((R + r) / 2, (a0 + a1) / 2);
      var ink = p.id === 'personal' ? ';fill:#1b1a2e' : '';   // white on turmeric is too faint
      var t = svgEl('text', { x: m[0], y: m[1] - 2, style: ink.slice(1) }, g); t.textContent = p.name[0];
      var t2 = svgEl('text', { x: m[0], y: m[1] + 15, style: 'font-weight:400;font-size:12px' + ink }, g); t2.textContent = 'Development';
      g.addEventListener('click', function () { pick(i); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } });
      segs.push(g);
    });
    svgEl('circle', { cx: cx, cy: cy, r: r - 8, 'class': 'hub' }, svg);
    var h1 = svgEl('text', { x: cx, y: cy - 4, 'class': 'hub-t' }, svg); h1.textContent = 'Sustainable';
    var h2 = svgEl('text', { x: cx, y: cy + 16, 'class': 'hub-t' }, svg); h2.textContent = 'Transformation';
    var cards = $$('.pillar');
    function pick(i) {
      segs.forEach(function (g, j) { g.classList.toggle('act', j === i); g.classList.toggle('dim', j !== i); });
      cards.forEach(function (c, j) { c.classList.toggle('act', j === i); });
      $('#pillars').classList.add('has-act');
    }
    cards.forEach(function (c, i) {
      c.addEventListener('click', function (e) { if (!e.target.closest('a')) pick(i); });
    });
    pick(0);
  })();

  /* ── funds flow ──────────────────────────────────── */
  (function flow() {
    var svg = $('#flow');
    var IN = [{ v: 1629.32, c: '--f1' }, { v: 61.77, c: '--f2' }, { v: 174.82, c: '--f3' }];
    var OUT = [{ v: 1600.61, c: '--f4' }, { v: 250.48, c: '--f5' }, { v: 14.81, c: '--f6' }];
    var TOTAL = 1865.90, H = 280, top = 30, gap = 12, nw = 16;
    var xL = 10, xM = 192, xR = 374;
    var sc = H / TOTAL;
    function stack(list, x) {
      var y = top - gap;
      return list.map(function (d) {
        y += gap; var h = Math.max(2, d.v * sc); var r = { x: x, y: y, h: h, d: d }; y += h; return r;
      });
    }
    var L = stack(IN, xL), Rr = stack(OUT, xR);
    var midTop = top + gap; // centre the total bar on the stacks
    function band(x0, y0, h0, x1, y1, h1, c) {
      var mx = (x0 + x1) / 2;
      svgEl('path', {
        d: 'M' + x0 + ' ' + y0 + 'C' + mx + ' ' + y0 + ' ' + mx + ' ' + y1 + ' ' + x1 + ' ' + y1 +
           'L' + x1 + ' ' + (y1 + h1) + 'C' + mx + ' ' + (y1 + h1) + ' ' + mx + ' ' + (y0 + h0) + ' ' + x0 + ' ' + (y0 + h0) + 'Z',
        'class': 'band', style: 'fill:var(' + c + ')'
      }, svg);
    }
    var yi = midTop;
    L.forEach(function (n) { band(xL + nw, n.y, n.h, xM, yi, n.d.v * sc, n.d.c); yi += n.d.v * sc; });
    var yo = midTop;
    Rr.forEach(function (n) { band(xM + nw, yo, n.d.v * sc, xR, n.y, n.h, n.d.c); yo += n.d.v * sc; });
    L.concat(Rr).forEach(function (n) {
      svgEl('rect', { x: n.x, y: n.y, width: nw, height: n.h, 'class': 'node', style: 'fill:var(' + n.d.c + ')' }, svg);
    });
    svgEl('rect', { x: xM, y: midTop, width: nw, height: TOTAL * sc, 'class': 'node', style: 'fill:#fff' }, svg);
    var t = svgEl('text', { x: xM + nw / 2, y: 14, 'class': 'tot' }, svg); t.textContent = '₹1,865.90 L';
    var t2 = svgEl('text', { x: xM + nw / 2, y: midTop + TOTAL * sc + 18, 'class': 'tot-s' }, svg); t2.textContent = 'total for the year';
    svg.setAttribute('viewBox', '0 0 400 ' + (midTop + TOTAL * sc + 26));
  })();

  /* ── entitlement linkages by scheme (chapter 2.3) ── */
  (function entitlements() {
    var ROWS = [
      ['New / additional PDS card', 4863, 4711, 4461],
      ['Old Age Pension (60+ / 80+)', 2340, 2340, 2259],
      ['Job Card (MGNREGA)', 3227, 3227, 1337],
      ['Housing Scheme', 4738, 4738, 162],
      ['PwD Pension / Certificate', 663, 586, 460],
      ['Widow / Unmarried Pension', 585, 556, 468],
      ['Farmer Entitlements (Registration / DBT)', 3115, 3115, 3115],
      ['Swachh Bharat Mission (IHHL)', 1159, 1159, 1159],
      ['Labour Card (BOCW)', 1052, 680, 663],
      ['Other schemes (Aadhaar, certificates, scholarships, etc.)', 4652, 4163, 4144]
    ];
    var table = $('#ent-table');
    if (!table) return;
    var max = Math.max.apply(null, ROWS.map(function (r) { return r[1]; }));
    var body = $('tbody', table);
    ROWS.forEach(function (r) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + r[0] + '</td><td class="n hide-sm">' + inr(r[1]) + '</td><td class="n hide-sm">' + inr(r[2]) + '</td><td class="n"><b>' + inr(r[3]) + '</b></td>' +
        '<td class="meter" aria-hidden="true"><div class="meter-track" style="width:' + (r[1] / max * 100).toFixed(1) + '%"><i class="ap" data-w="' + (r[2] / r[1] * 100).toFixed(1) + '%"></i><i class="ln" data-w="' + (r[3] / r[1] * 100).toFixed(1) + '%"></i></div></td>';
      body.appendChild(tr);
    });
    $('tfoot', table).innerHTML = '<tr><td>Total</td><td class="n hide-sm">26,394</td><td class="n hide-sm">25,275</td><td class="n">18,228</td><td class="meter" aria-hidden="true"></td></tr>';
    table._onIn = function () { $$('.meter-track i', table).forEach(function (i) { i.style.width = i.dataset.w; }); };
    if (still) table._onIn(); else io.observe(table);
  })();

  /* ── bars inside the chapter tables fill in when seen ── */
  $$('.rtable[data-meters]').forEach(function (t) {
    t._onIn = function () { $$('.meter-track i', t).forEach(function (i) { i.style.width = i.dataset.w; }); };
    if (still) t._onIn(); else io.observe(t);
  });

  /* ── 21 of 29 subjects only partially devolved (chapter 5.2) ── */
  (function devolve() {
    var box = $('.devolve');
    if (!box) return;
    for (var i = 0; i < 29; i++) {
      var c = document.createElement('i');
      if (i < 21) c.className = 'part';
      c.style.setProperty('--i', i);
      box.appendChild(c);
    }
    box._onIn = function () { box.classList.add('in'); };
    if (still) box._onIn(); else io.observe(box);
  })();

  /* ── spending bars ───────────────────────────────── */
  function stackBars(barSel, legSel, rows) {
    var total = rows.reduce(function (a, r) { return a + r.v; }, 0);
    var bar = $(barSel), leg = $(legSel);
    rows.forEach(function (r) {
      var s = document.createElement('span');
      s.style.setProperty('--c', 'var(' + r.c + ')');
      s.title = r.n + ': ₹' + inr(r.v, 2) + ' lakh';
      s.dataset.w = (r.v / total * 100).toFixed(2) + '%';
      bar.appendChild(s);
      var li = document.createElement('li');
      li.style.setProperty('--c', 'var(' + r.c + ')');
      li.innerHTML = '<i></i><span>' + r.n + '</span><span class="v">₹' + inr(r.v, 2) + ' L</span><span class="pc">' + (r.v / total * 100).toFixed(1) + '%</span>';
      leg.appendChild(li);
    });
    bar._onIn = function () { $$('span', bar).forEach(function (s) { s.style.width = s.dataset.w; }); };
    if (still) bar._onIn(); else io.observe(bar);
  }
  stackBars('#prog-stack', '#prog-legend', [
    { n: 'Preservation of environment', v: 727.68, c: '--f4' },
    { n: 'Education projects (non-formal)', v: 537.83, c: '--f1' },
    { n: 'Relief to the poor', v: 332.33, c: '--f5' },
    { n: 'Medical relief (preventive)', v: 2.77, c: '--f6' }
  ]);
  stackBars('#src-stack', '#src-legend', [
    { n: 'Asset fund', v: 262.25, c: '--f1' },
    { n: 'Project fund', v: 240.88, c: '--f4' },
    { n: 'General fund', v: 229.02, c: '--f2' },
    { n: 'Corpus fund', v: 135.84, c: '--f6' },
    { n: 'Current liabilities', v: 40.67, c: '--f3' }
  ]);
  stackBars('#est-stack', '#est-legend', [
    { n: 'Human Resources & Capacity Building', v: 85.12, c: '--f1' },
    { n: 'Capital/Non-Recurring Expenses', v: 60.32, c: '--f4' },
    { n: 'Administrative and Office Expenses', v: 55.47, c: '--f2' },
    { n: 'Consultancy & Expert Advisory Fees', v: 24.65, c: '--f5' },
    { n: 'Repair and Maintenance', v: 20.87, c: '--f3' },
    { n: 'Communication & Documentation', v: 4.06, c: '--f6' }
  ]);
  stackBars('#app-stack', '#app-legend', [
    { n: 'Current assets, loans & advances', v: 336.08, c: '--f5' },
    { n: 'Investments & fixed deposits', v: 310.33, c: '--f4' },
    { n: 'Fixed assets', v: 262.25, c: '--f2' }
  ]);

  /* ── smooth reveal: blocks glide up and fade in as they scroll into view ── */
  (function () {
    if (still || !('IntersectionObserver' in window)) return;
    var root = document.documentElement;
    var GROUPS = [
      // selector, effect
      ['.section .tag-row, .section .h2, .section .lede, .ix-note', 'up'],
      ['.box, .ring, .groups, .ix-group, .pillar, .card, .voice, .clip, .pubs li, .logo-wall li, .board li', 'up'],
      ['.story-card, .sub, .rtable-wrap, .meter, .disc, .card-nums, .photo-pair figure, .wide-ph, .feat-ph, .speaker-ph', 'up'],
      ['.ch-open .ch-num, .ch-open .ch-title, .ch-open .ch-tag, .ch-open .eyebrow', 'left'],
      ['.geo-frame, #map, #wheel, .centres-head, .lede.big', 'zoom']
    ];
    var seen = [];
    GROUPS.forEach(function (g) {
      $$(g[0]).forEach(function (el) {
        if (seen.indexOf(el) > -1 || el.closest('dialog, .hero, .bar')) return;
        seen.push(el);
        el.classList.add('rv', 'rv-' + g[1]);
      });
    });
    // siblings that reveal together arrive one after another
    seen.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (s) { return s.classList.contains('rv'); });
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty('--rv-d', Math.min(i, 7) * 80 + 'ms');
    });
    function settle(el) {   // hand the element back to its own hover transitions
      el.classList.remove('rv', 'rv-up', 'rv-left', 'rv-zoom', 'rv-in');
      el.style.removeProperty('--rv-d');
    }
    var pending = seen.slice();
    function reveal(el) {
      el.classList.add('rv-in');
      var d = parseFloat(el.style.getPropertyValue('--rv-d')) || 0;
      setTimeout(function () { settle(el); }, 1100 + d);
    }
    // reveal whatever has reached the lower part of the screen, or is already above it
    function check() {
      var edge = window.innerHeight * 0.94;
      pending = pending.filter(function (el) {
        if (el.closest('details:not([open])')) return true;
        var r = el.getBoundingClientRect();
        if (r.top < edge) { reveal(el); return false; }
        return true;
      });
      if (!pending.length) { window.removeEventListener('scroll', onMove); window.removeEventListener('resize', onMove); }
    }
    var last = 0, trail = 0;
    function onMove() {
      var now = Date.now();
      if (now - last > 90) { last = now; check(); }
      clearTimeout(trail); trail = setTimeout(check, 120);
    }
    root.classList.add('rv-on');
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    document.addEventListener('toggle', onMove, true);   // the resource centres list opening
    check();
    // safety net: nothing stays hidden if the page is printed or motion is paused
    window.addEventListener('beforeprint', function () { pending.forEach(reveal); pending = []; });
  })();

  /* ── pictures fade in as they finish loading ── */
  $$('main img').forEach(function (img) {
    if (still || img.complete) return;
    img.classList.add('img-wait');
    img.addEventListener('load', function () { img.classList.add('img-in'); }, { once: true });
    img.addEventListener('error', function () { img.classList.add('img-in'); }, { once: true });
  });
})();
