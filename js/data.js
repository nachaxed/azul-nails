/* ==========================================================================
   Azul Nails Studio — Datos del Estudio, Servicios, Galería y Experiencias
   Basado en @nailsazul2026 · La Línea de la Concepción (Cádiz)
   ========================================================================== */

window.AZUL_DATA = {
  studio: {
    name: 'Azul Nails Studio',
    tagline: 'Belleza en tus manos',
    artist: 'Azul Echeverri',
    instagramHandle: '@nailsazul2026',
    instagramUrl: 'https://www.instagram.com/nailsazul2026/',
    personalHandle: '@azul.echeverri',
    salonName: 'Peluquería & Estética Aquario',
    salonHandle: '@aqpeluqueria',
    address: 'Calle Cervantes, Peluquería & Estética Aquario',
    city: 'La Línea de la Concepción, Cádiz',
    phoneDisplay: '622 652 816',
    phoneRaw: '34622652816',
    bizumNumber: '622 652 816',
    hours: 'Lunes a Sábado · 10:00 a 20:00 (con cita previa)',
    depositAmount: 5,
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Calle+Cervantes+Peluqueria+Aquario+La+Linea+de+la+Concepcion'
  },

  services: [
    {
      id: 'semi-iniciacion',
      category: 'semipermanente',
      name: 'Semipermanente — Promo Iniciación',
      badge: 'Promo Iniciación',
      price: 10,
      duration: 50,
      summary:
        'Esmaltado semipermanente liso o color pleno cuidando siempre la salud de tu uña natural.',
      includes: [
        'Limado y forma personalizada',
        'Preparación suave de cutículas',
        'Color semipermanente de alto brillo',
        'Aceite nutritivo e hidratación final'
      ],
      image: 'assets/images/work-burgundy-gems.jpg'
    },
    {
      id: 'semi-diseno',
      category: 'semipermanente',
      name: 'Semipermanente + Francesa o Diseño',
      badge: 'Más pedido',
      price: 14,
      duration: 65,
      summary:
        'Base natural o tono suave con francesa clásica, francesa con brillito, pedrería sutil o detalles nail art.',
      includes: [
        'Manicura completa respetando uña natural',
        'Francesa clásica / glitter o 2 uñas decoradas',
        'Sellado gloss de larga duración',
        'Hidratación de manos y cutículas'
      ],
      image: 'assets/images/work-french-glitter.jpg'
    },
    {
      id: 'acrilico-iniciacion',
      category: 'acrilico',
      name: 'Uñas Acrílicas — Promo Iniciación',
      badge: 'Promo Iniciación',
      price: 15,
      duration: 90,
      summary:
        'Extensiones esculpidas en acrílico con largo y forma a elección (almendra, cuadrada o coffin) + esmaltado liso.',
      includes: [
        'Preparación y estructuración en acrílico',
        'Largo S/M personalizado y limado prolijo',
        'Esmaltado semipermanente en tono liso',
        'Acabado brillante o mate aterciopelado'
      ],
      image: 'assets/images/work-acrylic-nude.jpg'
    },
    {
      id: 'acrilico-nailart',
      category: 'acrilico',
      name: 'Acrílico Full Set + Nail Art / Pedrería',
      badge: 'Especial Eventos',
      price: 20,
      duration: 110,
      summary:
        'Set completo en acrílico con diseño personalizado: swirls, francesa con brillo, strass o temática de temporada.',
      includes: [
        'Esculpido acrílico resistente y cómodo',
        'Diseño personalizado (francesa, swirls, copos o strass)',
        'Sellado ultra gloss anti-rayaduras',
        'Asesoramiento previo según tu estilo'
      ],
      image: 'assets/images/work-festive-red.jpg'
    },
    {
      id: 'retirado-cuidado',
      category: 'extras',
      name: 'Retirado Suave + Cuidado Natural',
      badge: 'Cuidado Natural',
      price: 8,
      duration: 35,
      summary:
        'Retiro seguro de esmalte semipermanente o acrílico sin dañar la lámina, con tratamiento fortalecedor.',
      includes: [
        'Retirado cuidadoso sin limado agresivo',
        'Limpieza de cutículas y limado suave',
        'Base vitaminada fortalecedora',
        'Masaje con aceite regenerador'
      ],
      image: 'assets/images/studio-desk.jpg'
    }
  ],

  extras: [
    {
      id: 'extra-retirado',
      name: 'Retirado de esmalte previo',
      price: 4,
      duration: 15,
      note: 'Si traés semipermanente o acrílico anterior'
    },
    {
      id: 'extra-francesa',
      name: 'Francesa con brillito',
      price: 3,
      duration: 15,
      note: 'Toque luminoso en puntas'
    },
    {
      id: 'extra-pedreria',
      name: 'Pedrería / Cristales Strass',
      price: 3,
      duration: 10,
      note: 'Detalles delicados en 2 a 4 uñas'
    },
    {
      id: 'extra-nailart',
      name: 'Diseño Nail Art personalizado',
      price: 4,
      duration: 20,
      note: 'Swirls, corazones, detalles de temporada'
    }
  ],

  portfolio: [
    {
      id: 'gal-1',
      title: 'Francesa con brillito',
      category: 'francesa',
      categoryLabel: 'Francesa & Brillos',
      serviceId: 'semi-diseno',
      priceLabel: '14 € · 65 min',
      clientCredit: 'Set para Rosi (@mejiasr930)',
      description:
        'Base rosada translúcida con francesa clásica impecable y un toque sutil de micro-brillo champagne para iluminar las manos.',
      image: 'assets/images/work-french-glitter.jpg',
      alt: 'Manicura semipermanente francesa blanca con micro brillo champagne sobre cojín crema'
    },
    {
      id: 'gal-2',
      title: 'Borgoña & Pedrería',
      category: 'semipermanente',
      categoryLabel: 'Semipermanente',
      serviceId: 'semi-iniciacion',
      priceLabel: 'Desde 10 € · 50 min',
      clientCredit: 'Set para Ludmi (@ludmi_molina)',
      description:
        'Tono vino borgoña profundo con cristales minimalistas junto a la cutícula, trabajando siempre el cuidado de la uña natural.',
      image: 'assets/images/work-burgundy-gems.jpg',
      alt: 'Uñas semipermanentes en tono borgoña profundo con pequeños cristales cerca de la cutícula'
    },
    {
      id: 'gal-3',
      title: 'Acrílico Nude & Rose-Gold',
      category: 'acrilico',
      categoryLabel: 'Acrílico',
      serviceId: 'acrilico-iniciacion',
      priceLabel: 'Desde 15 € · 90 min',
      clientCredit: 'Colección Acrílico Atelier',
      description:
        'Extensiones en acrílico forma almendra en tono milky nude rosado con trazos orgánicos rose-gold de acabado ultra fino.',
      image: 'assets/images/work-acrylic-nude.jpg',
      alt: 'Uñas acrílicas forma almendra en tono nude rosado lechoso con líneas rose-gold'
    },
    {
      id: 'gal-4',
      title: 'Rojo Festivo & Copo de Nieve',
      category: 'acrilico',
      categoryLabel: 'Acrílico & Nail Art',
      serviceId: 'acrilico-nailart',
      priceLabel: '20 € · 110 min',
      clientCredit: 'Set para Adriana (@tt.adrianna)',
      description:
        'Acrílicas en rojo intenso combinadas con francesa blush, diseño delicado de copo de nieve y destellos dorados.',
      image: 'assets/images/work-festive-red.jpg',
      alt: 'Uñas acrílicas en rojo festivo y francesa suave con detalle delicado de copo de nieve'
    },
    {
      id: 'gal-5',
      title: 'Brillo Perlado Signature',
      category: 'francesa',
      categoryLabel: 'Francesa & Brillos',
      serviceId: 'semi-diseno',
      priceLabel: '14 € · 65 min',
      clientCredit: 'Look Signature Azul Nails',
      description:
        'Acabado perlado blush-pink con brillo espejo, ideal para novias, eventos especiales o un look limpio y elegante todos los días.',
      image: 'assets/images/hero-nails.jpg',
      alt: 'Manos con manicura gel perlada blush-pink y francesa brillante sobre tela de seda crema'
    },
    {
      id: 'gal-6',
      title: 'Nuestro Rincón en Aquario',
      category: 'semipermanente',
      categoryLabel: 'El Estudio',
      serviceId: 'semi-iniciacion',
      priceLabel: 'Calle Cervantes · La Línea',
      clientCredit: 'Peluquería & Estética Aquario',
      description:
        'Un espacio cálido, prolijo y preparado con lámparas LED, tonos seleccionados y formación certificada para que disfrutes tu momento.',
      image: 'assets/images/studio-desk.jpg',
      alt: 'Mesa de manicura luminosa de Azul Nails Studio con esmaltes ordenados, lámpara LED y certificado'
    }
  ],

  initialReviews: [
    {
      id: 'rev-1',
      name: 'Ludmi Molina',
      handle: '@ludmi_molina',
      rating: 5,
      service: 'Semipermanente + Pedrería',
      date: '14 dic 2026',
      comment:
        '¡Me encantaron, gracias!! 😍 Me hizo un borgoña con pedrería precioso y cuidó muchísimo mi uña natural en todo momento. Se nota el cariño y la prolijidad.'
    },
    {
      id: 'rev-2',
      name: 'Rosi Mejías',
      handle: '@mejiasr930',
      rating: 5,
      service: 'Francesa con brillito',
      date: '17 dic 2026',
      comment:
        'Fui por una francesa con brillito antes de las fiestas y el antes y después me dejó enamorada. Super delicadas, cómodas y el espacio en Peluquería Aquario es lindísimo.'
    },
    {
      id: 'rev-3',
      name: 'Adriana T.',
      handle: '@tt.adrianna',
      rating: 5,
      service: 'Acrílico + Nail Art',
      date: '11 dic 2026',
      comment:
        'Me hice acrílicas rojas con francesa y copitos de nieve para Navidad y quedaron espectaculares. Azul tiene una paciencia increíble y escucha exactamente lo que querés.'
    },
    {
      id: 'rev-4',
      name: 'Belén F.',
      handle: '@bfr_lm',
      rating: 5,
      service: 'Uñas Acrílicas',
      date: '10 dic 2026',
      comment:
        'Super recomendable en La Línea. El acabado queda finísimo, nada grueso, y el trato es súper cercano. Reservar y elegir el diseño fue facilísimo.'
    }
  ],

  timeSlots: ['10:00', '11:30', '13:00', '16:00', '17:30', '19:00']
};
