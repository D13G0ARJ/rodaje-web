// Lo único que hay que tocar para cambiar el número o los precios.
window.SITE = {
  // Número con código de país, solo cifras. Ejemplo: 584120000000
  whatsapp: '584149026516',
  currency: 'USD',
  plans: [
    {
      name: 'Un video',
      price: '30',
      detail: 'Para explicar una sola tarea, o para conocer cómo trabajo.',
      includes: ['Video de hasta 2 minutos', 'Manual en PDF', 'Tu logo y tu color'],
      message: 'Hola, vi tu página y me interesa un video de capacitación con su manual. Mi sistema es:',
    },
    {
      name: 'Paquete de 5',
      price: '120',
      detail: 'Para enseñar un módulo completo, tarea por tarea.',
      includes: ['5 videos de hasta 2 minutos', '5 manuales en PDF', 'Tu logo y tu color', 'La misma voz en toda la serie'],
      message: 'Hola, vi tu página y me interesa el paquete de 5 videos con sus manuales. Mi sistema es:',
      featured: true,
    },
    {
      name: 'Sistema completo',
      price: '',
      detail: 'Para sistemas con varios módulos o distintos tipos de usuario.',
      includes: ['Lista de videos hecha contigo', 'Un manual por cada video', 'Precio cerrado antes de empezar'],
      message: 'Hola, vi tu página y quiero capacitar a mi equipo en un sistema completo. Se trata de:',
    },
  ],
  message: 'Hola, vi tu página de videos de capacitación y quiero más información.',
};
