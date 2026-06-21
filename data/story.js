/* Investigador 404 · Historia original, sistema propio. */
window.STORY_DATA = {
  meta: {
    title: "Investigador 404: Rol Cósmico en Solitario",
    caseTitle: "El Faro que Recuerda",
    version: "1.1.0",
    saveKey: "investigador404.save.v1"
  },
  archetypes: {
    periodista: {
      name: "Periodista de sucesos",
      tagline: "Sabe leer mentiras, titulares y silencios.",
      stats: { investigacion: 8, ocultismo: 3, presencia: 6, suerte: 5 },
      maxHealth: 10,
      maxSanity: 72,
      items: ["Libreta impermeable", "Cámara plegable"],
      journal: ["Acepté el caso porque ningún periódico quiso tocarlo. Eso ya era una pista."]
    },
    anticuario: {
      name: "Anticuario ocultista",
      tagline: "Distingue una reliquia falsa de una que todavía sueña.",
      stats: { investigacion: 6, ocultismo: 8, presencia: 4, suerte: 4 },
      maxHealth: 9,
      maxSanity: 68,
      items: ["Lupa de latón", "Rosario sin cruz"],
      journal: ["La palabra 404 no pertenece al latín ni al griego. Parece una ausencia numerada."]
    },
    medico: {
      name: "Médico rural",
      tagline: "Conoce el cuerpo humano y cuándo deja de serlo.",
      stats: { investigacion: 6, ocultismo: 2, presencia: 7, suerte: 5 },
      maxHealth: 12,
      maxSanity: 76,
      items: ["Botiquín de campaña", "Morfina sellada"],
      journal: ["Me pidieron certificar una muerte. En el telegrama no constaba ningún cadáver."]
    },
    expolicia: {
      name: "Ex policía de Barcelona",
      tagline: "Ha visto crímenes, corrupción y habitaciones imposibles.",
      stats: { investigacion: 7, ocultismo: 2, presencia: 8, suerte: 3 },
      maxHealth: 11,
      maxSanity: 70,
      items: ["Revólver descargado", "Silbato oxidado"],
      journal: ["Lo aprendí tarde: a veces una puerta cerrada protege al culpable de nosotros."]
    }
  },
  locations: [
    { id: "bahia", name: "Bahía Negra", hint: "Pueblo costero borrado de algunos mapas." },
    { id: "pension", name: "Pensión La Sal", hint: "Habitaciones estrechas, paredes húmedas." },
    { id: "archivo", name: "Archivo municipal", hint: "Actas quemadas, tinta corrida." },
    { id: "muelle", name: "Muelle viejo", hint: "Redes, aceite y canciones sin boca." },
    { id: "iglesia", name: "Iglesia clausurada", hint: "Campanas mudas desde 1904." },
    { id: "faro", name: "Faro negro", hint: "La luz gira aunque no hay lámpara." },
    { id: "tuneles", name: "Túneles de marea", hint: "El mar entra respirando." },
    { id: "camara", name: "Cámara del Nombre", hint: "Lugar no certificado por la geometría." }
  ],
  nodes: {
    inicio: {
      title: "El telegrama sin remitente",
      location: "Bahía Negra",
      clock: "17 de octubre de 1927 · 20:14",
      map: "bahia",
      text: [
        "El tren te deja en una estación que no figura en tu billete. El andén huele a sal, carbón mojado y papel quemado.",
        "En el bolsillo llevas un telegrama: «VENGA SOLO. EL FARO HA DICHO SU NOMBRE. 404». La tinta parece reciente, pero el papel se deshace como si hubiera esperado cien años.",
        "Bahía Negra duerme bajo una lluvia oblicua. En lo alto del acantilado, el faro gira sin emitir luz. Cada vuelta marca un hueco en la noche."
      ],
      choices: [
        { text: "Registrarte en la pensión antes de investigar", target: "pension", effects: [{ type: "journal", text: "El pueblo evita mirar al faro cuando la luz no se enciende." }] },
        { text: "Ir directo al archivo municipal", target: "archivo", effects: [{ type: "stat", key: "sanity", delta: -1 }] },
        { text: "Bajar al muelle y escuchar a los pescadores", target: "muelle" }
      ]
    },
    pension: {
      title: "Pensión La Sal",
      location: "Calle de las Viudas",
      clock: "20:46",
      map: "pension",
      text: [
        "La dueña de la pensión te observa desde detrás de un mostrador cubierto de estampas religiosas dadas la vuelta. Te entrega una llave sin pedir nombre.",
        "Tu habitación contiene una cama, una palangana y un espejo cubierto con tela negra. Al retirar la tela, el cristal no refleja tu cara. Refleja el faro desde dentro.",
        "Bajo la almohada hay una hoja de cuaderno escrita con letra infantil: «No abras cuando llamen desde abajo»."
      ],
      choices: [
        {
          text: "Interrogar a la dueña con calma",
          check: { stat: "presencia", difficulty: 10, label: "Presencia" },
          successTarget: "pension_duena_habla",
          failTarget: "pension_duena_calla",
          successEffects: [{ type: "addClue", clue: "La dueña oyó a los desaparecidos cantar bajo el suelo" }],
          failEffects: [{ type: "stat", key: "sanity", delta: -3 }, { type: "journal", text: "La dueña no habla. Solo cuenta las llaves colgadas: hay una de más." }]
        },
        { text: "Examinar el espejo cubierto", target: "espejo", effects: [{ type: "stat", key: "sanity", delta: -2 }] },
        { text: "Salir hacia el archivo municipal", target: "archivo" },
        { text: "Bajar al muelle", target: "muelle" }
      ]
    },
    pension_duena_habla: {
      title: "La llave 404",
      location: "Pensión La Sal",
      clock: "21:03",
      map: "pension",
      text: [
        "La dueña apoya una mano sobre el libro de huéspedes. «La habitación 404 no existe», dice. «Por eso siempre está ocupada». Después arranca una página y te la da sin mirarte.",
        "En la página aparecen cuatro nombres repetidos durante décadas. Todos firmaron la misma noche. Todos con tu letra."
      ],
      choices: [
        { text: "Guardar la página arrancada", target: "pension", effects: [{ type: "addItem", item: "Página del libro de huéspedes" }, { type: "addClue", clue: "La habitación 404 no existe en el edificio" }, { type: "journal", text: "Cuatro firmas imposibles repetían mi letra antes de que yo naciera." }] },
        { text: "Preguntar por el faro negro", target: "iglesia", effects: [{ type: "addClue", clue: "El faro se apagó oficialmente en 1904" }] }
      ]
    },
    pension_duena_calla: {
      title: "Llaves que respiran",
      location: "Pensión La Sal",
      clock: "21:02",
      map: "pension",
      text: [
        "La dueña cierra el libro de huéspedes. Detrás de ella, una llave sin número se balancea sola. El metal empañado exhala como un animal pequeño.",
        "Cuando preguntas por ella, la mujer sube las escaleras y apaga una lámpara que nunca estuvo encendida."
      ],
      choices: [
        { text: "Robar la llave sin número", target: "escalera_404", effects: [{ type: "addItem", item: "Llave sin número" }, { type: "stat", key: "sanity", delta: -2 }] },
        { text: "No forzar nada. Ir al archivo", target: "archivo" },
        { text: "Salir al muelle", target: "muelle" }
      ]
    },
    espejo: {
      title: "El reflejo anterior",
      location: "Habitación 7",
      clock: "21:11",
      map: "pension",
      text: [
        "El espejo muestra una versión de la habitación inundada hasta el techo. En el fondo, tú estás sentado en la cama, seco, escribiendo un diario con los ojos vendados.",
        "Una mano al otro lado empaña el cristal y traza tres números: 4 · 0 · 4. Luego dibuja una puerta donde debería estar tu corazón."
      ],
      choices: [
        {
          text: "Copiar los símbolos del espejo",
          check: { stat: "ocultismo", difficulty: 12, label: "Ocultismo" },
          successTarget: "simbolos_copiados",
          failTarget: "espejo_roto",
          successEffects: [{ type: "addClue", clue: "El símbolo 404 funciona como dirección ritual" }, { type: "addItem", item: "Calco de símbolos" }],
          failEffects: [{ type: "stat", key: "sanity", delta: -6 }, { type: "stat", key: "health", delta: -1 }]
        },
        { text: "Cubrir el espejo y salir", target: "pension" }
      ]
    },
    simbolos_copiados: {
      title: "Dirección ritual",
      location: "Habitación 7",
      clock: "21:18",
      map: "pension",
      text: [
        "El calco no reproduce una palabra. Reproduce una coordenada: no señala un lugar, sino una ausencia entre dos lugares.",
        "Comprendes que el faro no guía barcos. Guía recuerdos hacia una boca antigua."
      ],
      choices: [
        { text: "Ir al archivo a buscar el origen del símbolo", target: "archivo" },
        { text: "Ir a la iglesia clausurada", target: "iglesia" }
      ]
    },
    espejo_roto: {
      title: "Siete años hacia dentro",
      location: "Habitación 7",
      clock: "21:17",
      map: "pension",
      text: [
        "El espejo se rompe hacia dentro. Los fragmentos caen en un suelo que no es el tuyo. Durante un segundo, todos reflejan una cara distinta, pero todas parpadean al mismo tiempo.",
        "Olvidas el nombre de una persona que amabas. No sabes cuál."
      ],
      choices: [
        { text: "Recoger un fragmento negro", target: "pension", effects: [{ type: "addItem", item: "Fragmento de espejo negro" }, { type: "journal", text: "Hay reflejos que no pertenecen al presente." }] },
        { text: "Salir sin tocar nada", target: "archivo" }
      ]
    },
    escalera_404: {
      title: "La planta que no cabe",
      location: "Pensión La Sal",
      clock: "21:20",
      map: "pension",
      text: [
        "La llave sin número abre una puerta al final de una escalera que antes terminaba en pared. Subes doce peldaños. Luego otros doce. Luego los mismos doce, pero mojados.",
        "La habitación 404 no tiene cama. Tiene un escritorio, una lámpara verde y tu telegrama escrito desde dentro."
      ],
      choices: [
        { text: "Leer el telegrama original", target: "telegrama_original", effects: [{ type: "stat", key: "sanity", delta: -4 }] },
        { text: "Huir de la habitación imposible", target: "pension" }
      ]
    },
    telegrama_original: {
      title: "El remitente eres tú",
      location: "Habitación 404",
      clock: "No consta",
      map: "pension",
      text: [
        "El telegrama original dice: «NO VENGA. SI YA HA VENIDO, MIENTA SOBRE SU NOMBRE». La firma es tuya, pero la tinta todavía está caliente.",
        "Debajo del escritorio encuentras una ampolla de cristal con agua negra. En su interior flota una campanilla minúscula."
      ],
      choices: [
        { text: "Tomar la ampolla de agua negra", target: "pension", effects: [{ type: "addItem", item: "Ampolla de agua negra" }, { type: "addClue", clue: "Alguien intentó advertirme desde la habitación 404" }] },
        { text: "Romper la ampolla", target: "llamada_subterranea", effects: [{ type: "stat", key: "sanity", delta: -5 }, { type: "setFlag", flag: "campana_despierta", value: true }] }
      ]
    },
    llamada_subterranea: {
      title: "La campana bajo el suelo",
      location: "Pensión La Sal",
      clock: "21:24",
      map: "pension",
      text: [
        "El cristal se rompe sin sonido. Desde el subsuelo de la pensión responde una campana que no golpea metal, sino memoria.",
        "Todas las puertas del pasillo se abren a la vez. Detrás de cada una hay mar."
      ],
      choices: [
        { text: "Correr hacia la calle", target: "bahia_intermedia", effects: [{ type: "stat", key: "health", delta: -1 }] },
        { text: "Seguir la campana hacia abajo", target: "tuneles_entrada", effects: [{ type: "addClue", clue: "La campana abre los túneles de marea" }] }
      ]
    },
    archivo: {
      title: "Actas de una ciudad que se niega",
      location: "Archivo municipal",
      clock: "21:32",
      map: "archivo",
      text: [
        "El archivo municipal ocupa el sótano del ayuntamiento. El funcionario de guardia duerme con los ojos abiertos. Sobre la mesa hay un sello: «NO EXISTE». Está gastado por el uso.",
        "Las actas entre 1903 y 1905 aparecen parcialmente quemadas. Una carpeta sobre el faro conserva olor a algas aunque está seca."
      ],
      choices: [
        {
          text: "Reconstruir las actas quemadas",
          check: { stat: "investigacion", difficulty: 8, label: "Investigación" },
          successTarget: "actas_reconstruidas",
          failTarget: "actas_fallo",
          successEffects: [{ type: "addClue", clue: "El faro fue construido sobre una cripta mareal" }, { type: "addItem", item: "Plano incompleto del faro" }],
          failEffects: [{ type: "stat", key: "sanity", delta: -3 }]
        },
        {
          text: "Buscar expedientes de desaparecidos",
          check: { stat: "investigacion", difficulty: 12, label: "Investigación" },
          successTarget: "desaparecidos",
          failTarget: "funcionario_despierta",
          successEffects: [{ type: "addClue", clue: "Los desaparecidos vuelven firmando como testigos" }],
          failEffects: [{ type: "stat", key: "sanity", delta: -2 }]
        },
        { text: "Ir a la iglesia clausurada", target: "iglesia" },
        { text: "Ir al muelle viejo", target: "muelle" }
      ]
    },
    actas_reconstruidas: {
      title: "1904: la noche sin costa",
      location: "Archivo municipal",
      clock: "22:01",
      map: "archivo",
      text: [
        "Las actas reconstruidas mencionan una tormenta que duró exactamente nueve minutos. Al terminar, la costa había retrocedido cuarenta metros y el faro tenía un piso nuevo.",
        "El alcalde ordenó tapiar la cripta de marea. La orden aparece firmada por todos los vecinos, incluidos dieciséis no nacidos y siete muertos."
      ],
      choices: [
        { text: "Marcar la entrada de la cripta en el plano", target: "archivo", effects: [{ type: "setFlag", flag: "entrada_cripta", value: true }, { type: "journal", text: "La cripta está debajo del faro, pero se accede desde el mar cuando la marea se retira." }] },
        { text: "Salir hacia el faro con el plano", target: "faro_exterior", requires: { items: ["Plano incompleto del faro"] } }
      ]
    },
    actas_fallo: {
      title: "La tinta se defiende",
      location: "Archivo municipal",
      clock: "21:54",
      map: "archivo",
      text: [
        "Al ordenar los papeles, la tinta de las actas sube por tus dedos como insectos líquidos. Las palabras no quieren ser leídas; quieren volver a entrar en alguien.",
        "Solo logras rescatar una frase: «El faro no se apagó. Aprendió a mirar hacia abajo»."
      ],
      choices: [
        { text: "Anotar la frase y cerrar la carpeta", target: "archivo", effects: [{ type: "addClue", clue: "El faro mira hacia abajo" }] },
        { text: "Forzar la lectura hasta el final", target: "lectura_forzada", effects: [{ type: "stat", key: "sanity", delta: -7 }] }
      ]
    },
    lectura_forzada: {
      title: "Nombres debajo de los nombres",
      location: "Archivo municipal",
      clock: "21:59",
      map: "archivo",
      text: [
        "Lees hasta que la tinta deja de ser tinta. Debajo de cada nombre humano aparece otro nombre, largo, húmedo, articulado con partes del cuerpo que no posees.",
        "El funcionario despierta. Sonríe sin labios. «Ahora ya sabe por qué quemamos los papeles»."
      ],
      choices: [
        { text: "Huir al muelle", target: "muelle", effects: [{ type: "addClue", clue: "Los nombres humanos ocultan nombres mareales" }] },
        { text: "Enfrentarte al funcionario", target: "funcionario_despierta" }
      ]
    },
    desaparecidos: {
      title: "Testigos que regresan",
      location: "Archivo municipal",
      clock: "22:07",
      map: "archivo",
      text: [
        "Encuentras once expedientes de desaparecidos. Cada carpeta contiene una declaración posterior firmada por el propio desaparecido como testigo de su desaparición.",
        "Todos repiten una frase: «La cámara no mata. Archiva»."
      ],
      choices: [
        { text: "Copiar los nombres repetidos", target: "archivo", effects: [{ type: "addItem", item: "Lista de desaparecidos" }, { type: "journal", text: "La cámara bajo el faro parece conservar personas como documentos." }] },
        { text: "Cruzar datos con la iglesia", target: "iglesia", effects: [{ type: "setFlag", flag: "buscar_bautismos", value: true }] }
      ]
    },
    funcionario_despierta: {
      title: "El funcionario despierto",
      location: "Archivo municipal",
      clock: "22:09",
      map: "archivo",
      text: [
        "El funcionario abre la boca y de ella sale el ruido de un sello estampando papel mojado. En cada golpe, una parte de tu biografía queda marcada como inexistente.",
        "Consigues salir, pero al mirar tu documento de identidad falta tu segundo apellido. No recuerdas haberlo tenido nunca."
      ],
      choices: [
        { text: "Refugiarte en la iglesia clausurada", target: "iglesia", effects: [{ type: "stat", key: "sanity", delta: -3 }] },
        { text: "Bajar al muelle para respirar aire libre", target: "muelle" }
      ]
    },
    muelle: {
      title: "Canción de redes vacías",
      location: "Muelle viejo",
      clock: "22:23",
      map: "muelle",
      text: [
        "El muelle cruje bajo la lluvia. Tres pescadores remiendan redes que parecen tejidas con cabello. Ninguno mira al mar.",
        "Una radio antigua emite música de salón entre ráfagas de estática. A veces, dentro de la estática, alguien pronuncia tu nombre con acento de ahogado."
      ],
      choices: [
        {
          text: "Ganar la confianza de los pescadores",
          check: { stat: "presencia", difficulty: 8, label: "Presencia" },
          successTarget: "pescadores_hablan",
          failTarget: "pescadores_callan",
          successEffects: [{ type: "addClue", clue: "La marea baja abrirá un túnel bajo el faro" }],
          failEffects: [{ type: "stat", key: "sanity", delta: -2 }]
        },
        {
          text: "Seguir la voz en la radio",
          check: { stat: "suerte", difficulty: 15, label: "Suerte" },
          successTarget: "radio_mensaje",
          failTarget: "radio_arrastra",
          successEffects: [{ type: "addItem", item: "Frecuencia 404" }, { type: "addClue", clue: "La radio capta la cámara bajo el faro" }],
          failEffects: [{ type: "stat", key: "sanity", delta: -5 }]
        },
        { text: "Caminar hacia el faro negro", target: "faro_exterior" },
        { text: "Subir a la iglesia clausurada", target: "iglesia" }
      ]
    },
    pescadores_hablan: {
      title: "La marea que obedece",
      location: "Muelle viejo",
      clock: "22:41",
      map: "muelle",
      text: [
        "El más viejo de los pescadores te advierte: «No entre cuando el mar se retire. No es una bajamar. Es una invitación». Luego deja una navaja de hueso sobre una caja de sardinas.",
        "La hoja no corta cuerda. Corta el sonido. Por un instante, la lluvia cae en silencio."
      ],
      choices: [
        { text: "Aceptar la navaja de hueso", target: "muelle", effects: [{ type: "addItem", item: "Navaja de hueso" }, { type: "journal", text: "La navaja de hueso puede cortar una voz, quizá un nombre." }] },
        { text: "Preguntar por los túneles", target: "tuneles_entrada", effects: [{ type: "setFlag", flag: "entrada_tuneles_muelle", value: true }] }
      ]
    },
    pescadores_callan: {
      title: "Tres hombres sin sombra",
      location: "Muelle viejo",
      clock: "22:39",
      map: "muelle",
      text: [
        "Los pescadores dejan de remendar. Sus sombras siguen trabajando un momento más. Luego se meten por las rendijas del muelle y desaparecen bajo las tablas.",
        "La radio susurra: «No confíe en quienes aún tienen sombra»."
      ],
      choices: [
        { text: "Anotar la advertencia", target: "muelle", effects: [{ type: "addClue", clue: "Algunas sombras trabajan para el faro" }] },
        { text: "Seguir las sombras bajo el muelle", target: "tuneles_entrada", effects: [{ type: "stat", key: "health", delta: -1 }] }
      ]
    },
    radio_mensaje: {
      title: "Frecuencia 404",
      location: "Muelle viejo",
      clock: "22:46",
      map: "muelle",
      text: [
        "Girando el dial entre emisoras muertas, encuentras una frecuencia limpia: 404 kilociclos. Una voz infantil dicta coordenadas con paciencia escolar.",
        "«Cuando llegue a la cámara, no pronuncie su nombre. Pronuncie el mío». Después solo queda una nana deformada por el agua."
      ],
      choices: [
        { text: "Memorizar la voz infantil", target: "muelle", effects: [{ type: "setFlag", flag: "voz_infantil", value: true }, { type: "journal", text: "La voz de la frecuencia 404 pide sustituir mi nombre por el suyo." }] },
        { text: "Llevar la radio hacia el faro", target: "faro_exterior" }
      ]
    },
    radio_arrastra: {
      title: "La emisora te escucha",
      location: "Muelle viejo",
      clock: "22:44",
      map: "muelle",
      text: [
        "La radio no emite: aspira. Durante unos segundos, notas cómo te arranca palabras de la garganta. Cuando sueltas el aparato, ya no recuerdas la dirección de tu casa.",
        "En la estática queda grabada tu respiración, pero retrasada medio minuto."
      ],
      choices: [
        { text: "Romper la radio", target: "muelle", effects: [{ type: "addItem", item: "Válvula de radio quemada" }] },
        { text: "Conservar la radio a pesar de todo", target: "muelle", effects: [{ type: "addItem", item: "Radio hambrienta" }, { type: "setFlag", flag: "radio_peligrosa", value: true }] }
      ]
    },
    iglesia: {
      title: "La iglesia clausurada",
      location: "Santa Brígida del Mar",
      clock: "23:06",
      map: "iglesia",
      text: [
        "La iglesia está sellada con tablones, pero el portón principal cede con un quejido dócil. En el altar no hay crucifijo. Hay un hueco rectangular con forma de expediente abierto.",
        "Los bancos están cubiertos de sal. En cada respaldo alguien talló el mismo número: 404."
      ],
      choices: [
        {
          text: "Examinar el altar hueco",
          check: { stat: "ocultismo", difficulty: 8, label: "Ocultismo" },
          successTarget: "altar_hueco",
          failTarget: "salmo_invertido",
          successEffects: [{ type: "addClue", clue: "El altar era una tapa ritual para la cripta" }],
          failEffects: [{ type: "stat", key: "sanity", delta: -4 }]
        },
        {
          text: "Buscar el libro de bautismos",
          target: "bautismos",
          requires: { flagsAny: ["buscar_bautismos"] },
          effects: [{ type: "addClue", clue: "Los desaparecidos fueron rebautizados con nombres de marea" }]
        },
        { text: "Fotografiar los bancos marcados", target: "foto_bancos", requires: { itemsAny: ["Cámara plegable"] } },
        { text: "Salir hacia el faro negro", target: "faro_exterior" },
        { text: "Volver al pueblo", target: "bahia_intermedia" }
      ]
    },
    altar_hueco: {
      title: "La tapa de piedra",
      location: "Iglesia clausurada",
      clock: "23:19",
      map: "iglesia",
      text: [
        "El hueco del altar encaja con las medidas de una tapa de piedra. No contenía reliquias: contenía presión. La iglesia no fue construida para adorar, sino para mantener algo abajo.",
        "Bajo una baldosa encuentras un disco de plomo con una inscripción: «Para cerrar, entregar un nombre verdadero»."
      ],
      choices: [
        { text: "Guardar el disco de plomo", target: "iglesia", effects: [{ type: "addItem", item: "Disco de plomo" }, { type: "addClue", clue: "Cerrar la cámara exige un nombre verdadero" }] },
        { text: "Ir al faro con el disco", target: "faro_exterior", requires: { items: ["Disco de plomo"] } }
      ]
    },
    salmo_invertido: {
      title: "El salmo que sube",
      location: "Iglesia clausurada",
      clock: "23:18",
      map: "iglesia",
      text: [
        "Al tocar el altar, un salmo sube desde el suelo en una lengua que imita el castellano para burlarse de él. Cada verso termina con tu nombre, pero pronunciado por alguien que tiene demasiadas mandíbulas.",
        "La sal de los bancos se levanta como nieve y forma una figura infantil frente al confesionario."
      ],
      choices: [
        { text: "Preguntar a la figura qué quiere", target: "nino_sal", effects: [{ type: "stat", key: "sanity", delta: -2 }] },
        { text: "Abandonar la iglesia", target: "faro_exterior" }
      ]
    },
    bautismos: {
      title: "Nombres de marea",
      location: "Sacristía",
      clock: "23:26",
      map: "iglesia",
      text: [
        "El libro de bautismos no registra nacimientos. Registra sustituciones. Junto a cada nombre humano aparece una palabra mareal y una fecha futura.",
        "Tu nombre está en la última línea. A la derecha, el espacio mareal aún está vacío."
      ],
      choices: [
        { text: "Arrancar la página de tu nombre", target: "iglesia", effects: [{ type: "addItem", item: "Página de bautismo futura" }, { type: "stat", key: "sanity", delta: -3 }] },
        { text: "Escribir un nombre falso en el espacio vacío", target: "nombre_falso", effects: [{ type: "setFlag", flag: "nombre_falso", value: true }] }
      ]
    },
    nombre_falso: {
      title: "La mentira útil",
      location: "Sacristía",
      clock: "23:29",
      map: "iglesia",
      text: [
        "Escribes un nombre falso. Durante un segundo, la iglesia respira satisfecha. No has engañado a la cosa de abajo; has creado una demora.",
        "La tinta falsa se mueve como una larva hacia el margen de la página."
      ],
      choices: [
        { text: "Aprovechar la demora y dirigirte al faro", target: "faro_exterior", effects: [{ type: "addClue", clue: "Un nombre falso puede ganar tiempo, no cerrar la cámara" }] }
      ]
    },
    foto_bancos: {
      title: "La fotografía revela demasiado",
      location: "Iglesia clausurada",
      clock: "23:21",
      map: "iglesia",
      text: [
        "El fogonazo de la cámara ilumina la nave. En la placa no aparecen bancos: aparecen personas sentadas, empapadas, con la cabeza inclinada hacia atrás y la boca abierta.",
        "Entre ellas estás tú. No eres el único tú."
      ],
      choices: [
        { text: "Guardar la placa fotográfica", target: "iglesia", effects: [{ type: "addItem", item: "Placa de los congregados" }, { type: "addClue", clue: "La iglesia conserva versiones futuras de los visitantes" }, { type: "stat", key: "sanity", delta: -4 }] },
        { text: "Romper la placa", target: "iglesia", effects: [{ type: "stat", key: "sanity", delta: 2 }] }
      ]
    },
    nino_sal: {
      title: "El niño hecho de sal",
      location: "Confesionario",
      clock: "23:24",
      map: "iglesia",
      text: [
        "La figura infantil no tiene ojos. Tiene dos pozos de agua quieta. «Me llamé Tomás cuando todavía había arriba», dice. «Si va a bajar, lleve algo que corte nombres»."
      ],
      choices: [
        { text: "Prometer recordar a Tomás", target: "iglesia", effects: [{ type: "addClue", clue: "Tomás fue archivado bajo el faro" }, { type: "setFlag", flag: "promesa_tomas", value: true }] },
        { text: "Preguntar cómo cerrar la cámara", target: "altar_hueco", effects: [{ type: "stat", key: "sanity", delta: -1 }] }
      ]
    },
    bahia_intermedia: {
      title: "El pueblo sin ventanas",
      location: "Bahía Negra",
      clock: "23:40",
      map: "bahia",
      text: [
        "Al volver a la calle, descubres que todas las ventanas del pueblo han sido tapiadas desde dentro. Sin embargo, detrás de los ladrillos alguien respira con paciencia.",
        "El faro gira más rápido. No ilumina el mar: ilumina tus recuerdos, uno por uno, buscando una puerta."
      ],
      choices: [
        { text: "Aceptar que no habrá ayuda y caminar al faro", target: "faro_exterior" },
        { text: "Hacer una última búsqueda en el archivo", target: "archivo" },
        { text: "Volver a la iglesia", target: "iglesia" }
      ]
    },
    faro_exterior: {
      title: "El faro negro",
      location: "Acantilado norte",
      clock: "00:04",
      map: "faro",
      text: [
        "El faro se alza sobre el acantilado como un hueso clavado en la costa. La puerta principal está abierta. Desde dentro llega olor a habitación cerrada y océano profundo.",
        "Cada vuelta de la linterna invisible borra durante un latido una palabra de tu mente. Primero nombres de calles. Luego canciones. Luego el color exacto de la infancia."
      ],
      choices: [
        {
          text: "Entrar usando el plano del archivo",
          target: "faro_interior_seguro",
          requires: { items: ["Plano incompleto del faro"] },
          effects: [{ type: "journal", text: "El plano evita la escalera central: parece que la escalera no siempre lleva al mismo piso." }]
        },
        {
          text: "Entrar por la puerta principal",
          target: "faro_interior",
          effects: [{ type: "stat", key: "sanity", delta: -3 }]
        },
        {
          text: "Esperar a que baje la marea y buscar los túneles",
          target: "tuneles_entrada",
          requires: { cluesAny: ["La marea baja abrirá un túnel bajo el faro", "El faro fue construido sobre una cripta mareal"], flagsAny: ["entrada_cripta", "entrada_tuneles_muelle"] }
        },
        { text: "Abandonar Bahía Negra", target: "final_huida", effects: [{ type: "setFlag", flag: "huyo", value: true }] }
      ]
    },
    faro_interior: {
      title: "La escalera que baja subiendo",
      location: "Interior del faro",
      clock: "00:17",
      map: "faro",
      text: [
        "Subes la escalera durante diez minutos y llegas a un sótano. En las paredes hay cuadros de antiguos fareros, todos pintados sin rostro. Sus marcos gotean agua de mar.",
        "Una compuerta circular late bajo tus pies. No tiene pomo. Tiene un espacio para una mano."
      ],
      choices: [
        {
          text: "Abrir la compuerta con fuerza",
          check: { stat: "presencia", difficulty: 18, label: "Temple" },
          successTarget: "tuneles_entrada",
          failTarget: "faro_muerde",
          successEffects: [{ type: "stat", key: "health", delta: -1 }],
          failEffects: [{ type: "stat", key: "health", delta: -3 }, { type: "stat", key: "sanity", delta: -4 }]
        },
        { text: "Buscar otro acceso", target: "faro_interior_seguro" }
      ]
    },
    faro_interior_seguro: {
      title: "El piso oculto",
      location: "Interior del faro",
      clock: "00:22",
      map: "faro",
      text: [
        "Siguiendo el plano incompleto, evitas la escalera central y encuentras una trampilla tras un armario de aceite. En el mapa, ese hueco aparece dibujado como una boca cerrada.",
        "La trampilla conduce a escalones excavados en roca negra. Oyes agua moviéndose debajo de la piedra."
      ],
      choices: [
        { text: "Descender a los túneles de marea", target: "tuneles_entrada" },
        {
          text: "Dejar una marca de tiza para poder volver",
          target: "tuneles_entrada",
          effects: [{ type: "addItem", item: "Marca de retorno" }, { type: "journal", text: "La marca de tiza tiembla como si quisiera borrarse sola." }]
        }
      ]
    },
    faro_muerde: {
      title: "La compuerta tiene dientes",
      location: "Interior del faro",
      clock: "00:23",
      map: "faro",
      text: [
        "La compuerta se abre lo justo para morderte la palma. La sangre cae en vertical durante un segundo, luego decide caer hacia arriba.",
        "La cerradura reconoce tu sangre. Se abre con gratitud."
      ],
      choices: [
        { text: "Entrar antes de perder el valor", target: "tuneles_entrada", effects: [{ type: "addClue", clue: "La cámara reconoce sangre y nombres" }] }
      ]
    },
    tuneles_entrada: {
      title: "Túneles de marea",
      location: "Bajo el faro",
      clock: "00:48",
      map: "tuneles",
      text: [
        "Los túneles respiran al ritmo del mar. Las paredes no están húmedas: sudan memoria. Cada gota contiene un instante ajeno: una boda, un incendio, una cuna vacía.",
        "Al fondo, una campana diminuta suena sin moverse. Responde a tu pulso."
      ],
      choices: [
        {
          text: "Avanzar siguiendo la campana",
          check: { stat: "suerte", difficulty: 10, label: "Suerte" },
          successTarget: "pozo_memoria",
          failTarget: "tunel_perdido",
          successEffects: [{ type: "addClue", clue: "La campana marca el camino menos imposible" }],
          failEffects: [{ type: "stat", key: "sanity", delta: -5 }, { type: "stat", key: "health", delta: -1 }]
        },
        {
          text: "Usar la frecuencia 404 como guía",
          target: "pozo_memoria",
          requires: { items: ["Frecuencia 404"] },
          effects: [{ type: "stat", key: "sanity", delta: -2 }]
        },
        {
          text: "Cortar el sonido con la navaja de hueso",
          target: "silencio_tuneles",
          requires: { items: ["Navaja de hueso"] },
          effects: [{ type: "setFlag", flag: "silencio_cortado", value: true }]
        }
      ]
    },
    tunel_perdido: {
      title: "La ruta circular",
      location: "Túneles de marea",
      clock: "01:11",
      map: "tuneles",
      text: [
        "Caminas hasta encontrar tus propias huellas llegando desde la dirección opuesta. Una de ellas está llena de agua fresca. Otra, de sangre seca.",
        "En la pared aparece escrito con uñas: «No todos los que bajan son el primero»."
      ],
      choices: [
        { text: "Seguir la huella de agua", target: "pozo_memoria", effects: [{ type: "stat", key: "sanity", delta: -2 }] },
        { text: "Seguir la huella de sangre", target: "encuentro_doble", effects: [{ type: "stat", key: "health", delta: -1 }] }
      ]
    },
    silencio_tuneles: {
      title: "El silencio cortado",
      location: "Túneles de marea",
      clock: "01:02",
      map: "tuneles",
      text: [
        "La navaja atraviesa el aire y corta la campana en dos mitades mudas. Sin sonido, los túneles dejan de fingir ser pasillos. Durante un instante ves su verdadera forma: venas enormes bajo el pueblo.",
        "El silencio abre un camino recto hacia una puerta de piedra."
      ],
      choices: [
        { text: "Avanzar hasta la puerta de piedra", target: "puerta_piedra", effects: [{ type: "addClue", clue: "El silencio debilita a la cámara" }] }
      ]
    },
    encuentro_doble: {
      title: "El investigador anterior",
      location: "Túneles de marea",
      clock: "01:18",
      map: "tuneles",
      text: [
        "Te encuentras contigo mismo sentado contra la pared, mucho más viejo, empapado y sin lengua. Sostiene una libreta idéntica a la tuya. En la última página ha escrito una sola instrucción: «Miente mejor»."
      ],
      choices: [
        { text: "Tomar la libreta del doble", target: "pozo_memoria", effects: [{ type: "addItem", item: "Libreta del doble" }, { type: "addClue", clue: "Mentir sobre el nombre puede desviar el archivo" }, { type: "stat", key: "sanity", delta: -6 }] },
        { text: "No tocar nada y retroceder", target: "pozo_memoria", effects: [{ type: "stat", key: "sanity", delta: -2 }] }
      ]
    },
    pozo_memoria: {
      title: "El pozo de memoria",
      location: "Túneles de marea",
      clock: "01:31",
      map: "tuneles",
      text: [
        "El túnel desemboca en un pozo sin agua. En el fondo se oyen voces enumerando vidas enteras como si fueran inventario. La tuya aparece entre ellas, pero incompleta.",
        "Una escalera de hierro baja hacia una luz negra. A cada peldaño, recuerdas algo que no viviste: manos pequeñas golpeando una puerta, un sacerdote llorando, un farero firmando con sangre." 
      ],
      choices: [
        {
          text: "Descender sin mirar atrás",
          target: "puerta_piedra",
          effects: [{ type: "stat", key: "sanity", delta: -3 }]
        },
        {
          text: "Dejar una parte de tu memoria en el pozo para aligerarte",
          target: "puerta_piedra",
          effects: [{ type: "stat", key: "sanity", delta: 4 }, { type: "setFlag", flag: "memoria_entregada", value: true }, { type: "journal", text: "Entregué un recuerdo al pozo. Ya no sé qué perdí, pero camino con menos miedo." }]
        },
        {
          text: "Llamar a Tomás por su nombre",
          target: "tomas_responde",
          requires: { flagsAny: ["promesa_tomas"] },
          effects: [{ type: "setFlag", flag: "tomas_ayuda", value: true }]
        }
      ]
    },
    tomas_responde: {
      title: "El niño archivado",
      location: "Pozo de memoria",
      clock: "01:34",
      map: "tuneles",
      text: [
        "Pronuncias «Tomás» y el pozo deja de enumerar durante un segundo. Una mano infantil hecha de sal aparece entre dos peldaños y te entrega un botón de nácar.",
        "«Era de mi abrigo», susurra. «Sirve para recordar que fui alguien, no una entrada»."
      ],
      choices: [
        { text: "Guardar el botón de Tomás", target: "puerta_piedra", effects: [{ type: "addItem", item: "Botón de Tomás" }, { type: "addClue", clue: "Recordar a los archivados debilita el ritual" }, { type: "stat", key: "sanity", delta: 3 }] }
      ]
    },
    puerta_piedra: {
      title: "La puerta de piedra viva",
      location: "Antesala de la Cámara",
      clock: "01:49",
      map: "camara",
      text: [
        "La puerta no tiene cerradura. Tiene una superficie blanda, casi cutánea, donde aparecen y desaparecen nombres humanos. Algunos son conocidos. Otros deberían ser imposibles.",
        "El disco de plomo encajaría en el centro. La navaja podría cortar las letras. Tu voz podría mentir."
      ],
      choices: [
        {
          text: "Encajar el disco de plomo",
          target: "camara_entrada",
          requires: { items: ["Disco de plomo"] },
          effects: [{ type: "setFlag", flag: "sello_plomo", value: true }, { type: "stat", key: "sanity", delta: -1 }]
        },
        {
          text: "Cortar tu nombre con la navaja de hueso",
          target: "camara_entrada",
          requires: { items: ["Navaja de hueso"] },
          effects: [{ type: "setFlag", flag: "nombre_cortado", value: true }, { type: "stat", key: "sanity", delta: -8 }, { type: "addClue", clue: "Mi nombre puede separarse de mí, pero no gratis" }]
        },
        {
          text: "Pronunciar un nombre falso",
          target: "camara_entrada",
          requires: { flagsAny: ["nombre_falso"] },
          effects: [{ type: "setFlag", flag: "puerta_enganada", value: true }]
        },
        {
          text: "Empujar la puerta sin preparación",
          target: "camara_entrada_brutal",
          effects: [{ type: "stat", key: "sanity", delta: -8 }, { type: "stat", key: "health", delta: -2 }]
        }
      ]
    },
    camara_entrada_brutal: {
      title: "La puerta cobra entrada",
      location: "Cámara del Nombre",
      clock: "02:03",
      map: "camara",
      text: [
        "La puerta se abre arrancando algo de ti. No sabes qué falta hasta que intentas pensar en tu voz interior y descubres que ahora habla con acento de otra persona.",
        "Has entrado, pero la cámara ya posee una pieza de tu identidad."
      ],
      choices: [
        { text: "Continuar hasta el centro", target: "camara_entrada", effects: [{ type: "setFlag", flag: "camara_tiene_pieza", value: true }] }
      ]
    },
    camara_entrada: {
      title: "La Cámara del Nombre",
      location: "Bajo el faro negro",
      clock: "02:10",
      map: "camara",
      text: [
        "La cámara no es una sala, sino un archivo circular excavado en materia que recuerda haber sido carne. Miles de nichos guardan frascos con agua negra. En cada frasco flota una voz.",
        "En el centro hay un atril. Sobre él, un expediente abierto con tu vida escrita hasta esta frase. La línea siguiente espera tu decisión.",
        "Entonces comprendes el mecanismo: el faro no devora cuerpos. Devora nombres. Sin nombre, una persona queda disponible para que algo antiguo la use como máscara."
      ],
      choices: [
        {
          text: "Cerrar la cámara entregando tu nombre verdadero",
          target: "ritual_nombre",
          requires: { items: ["Disco de plomo"] },
          effects: [{ type: "stat", key: "sanity", delta: -10 }]
        },
        {
          text: "Liberar a los archivados recordando sus nombres",
          target: "ritual_memoria",
          requires: { cluesAny: ["Recordar a los archivados debilita el ritual", "Los desaparecidos vuelven firmando como testigos"], itemsAny: ["Lista de desaparecidos", "Botón de Tomás"] },
          effects: [{ type: "stat", key: "sanity", delta: -5 }]
        },
        {
          text: "Mentir al expediente con un nombre falso",
          target: "ritual_mentira",
          requires: { flagsAny: ["nombre_falso", "puerta_enganada"], cluesAny: ["Mentir sobre el nombre puede desviar el archivo", "Un nombre falso puede ganar tiempo, no cerrar la cámara"] }
        },
        {
          text: "Quemar el expediente con la lámpara del atril",
          check: { stat: "suerte", difficulty: 22, label: "Suerte" },
          successTarget: "final_sobrevive_publica",
          failTarget: "final_archivado",
          successEffects: [{ type: "stat", key: "health", delta: -4 }, { type: "stat", key: "sanity", delta: -12 }],
          failEffects: [{ type: "stat", key: "sanity", delta: -20 }]
        }
      ]
    },
    ritual_nombre: {
      title: "El pago verdadero",
      location: "Cámara del Nombre",
      clock: "02:22",
      map: "camara",
      text: [
        "Colocas el disco de plomo sobre el expediente y pronuncias tu nombre verdadero. La cámara se inclina hacia ti con una gratitud inmensa y horrible.",
        "Tu nombre cae de tu boca como una llave caliente. El disco se cierra. Los frascos de agua negra estallan uno a uno. Arriba, el faro se apaga por primera vez en veintitrés años."
      ],
      choices: [
        { text: "Aceptar el precio", target: "final_cierra_sin_nombre", effects: [{ type: "setFlag", flag: "camara_cerrada", value: true }] }
      ]
    },
    ritual_memoria: {
      title: "Los archivados responden",
      location: "Cámara del Nombre",
      clock: "02:24",
      map: "camara",
      text: [
        "Lees los nombres de los desaparecidos. Algunos los inventas. Otros te los dicta Tomás desde algún lugar de sal y frío. La cámara tiembla: no puede archivar a quien está siendo recordado.",
        "Los frascos se agrietan. Las voces salen como vapor. Por un momento, todos los nichos pronuncian nombres humanos, sencillos, imperfectos, vivos."
      ],
      choices: [
        {
          text: "Usar el caos para sellar la cámara",
          target: "final_libera_pueblo",
          requires: { itemsAny: ["Disco de plomo", "Navaja de hueso", "Botón de Tomás"] },
          effects: [{ type: "setFlag", flag: "archivados_liberados", value: true }]
        },
        { text: "Escapar mientras la cámara se rompe", target: "final_sobrevive_publica", effects: [{ type: "stat", key: "health", delta: -2 }] }
      ]
    },
    ritual_mentira: {
      title: "La mentira que camina",
      location: "Cámara del Nombre",
      clock: "02:26",
      map: "camara",
      text: [
        "Pronuncias el nombre falso. El expediente lo acepta. Durante unos segundos, la cámara archiva a alguien que no existe.",
        "Ese alguien aprende rápido. Empieza como una palabra. Luego una sombra. Luego una figura con tu altura esperando detrás de ti. Has ganado tiempo, pero has fabricado un sustituto."
      ],
      choices: [
        { text: "Huir antes de que la mentira tenga cara", target: "final_huida_maldita", effects: [{ type: "setFlag", flag: "doble_falso", value: true }] },
        { text: "Cortar la mentira con la navaja", target: "final_libera_pueblo", requires: { items: ["Navaja de hueso"] }, effects: [{ type: "stat", key: "sanity", delta: -6 }] }
      ]
    },
    final_cierra_sin_nombre: {
      title: "Final: El investigador sin nombre",
      location: "Epílogo",
      clock: "Amanecer",
      map: "bahia",
      ending: true,
      text: [
        "Bahía Negra amanece con ventanas abiertas. La gente habla del faro como de una ruina vieja. Nadie recuerda haber tenido miedo.",
        "Tú despiertas en el tren de vuelta. Conservas tus notas, tus cicatrices y una paz extraña. En tu documento de identidad, donde debería estar tu nombre, solo queda una mancha gris.",
        "Has salvado el pueblo. Has perdido la forma en que el mundo te llama."
      ],
      choices: [
        { text: "Comenzar un nuevo expediente", action: "restart" }
      ]
    },
    final_libera_pueblo: {
      title: "Final: Los nombres regresan",
      location: "Epílogo",
      clock: "Amanecer",
      map: "bahia",
      ending: true,
      text: [
        "El faro se derrumba hacia dentro, como si alguien cerrara un libro demasiado pesado. Del mar emergen voces humanas, no gritos: saludos, disculpas, canciones recordadas a medias.",
        "En el pueblo, las familias despiertan pronunciando nombres que creían no conocer. Tomás vuelve en forma de botón de nácar sobre una mesa de cocina.",
        "Tu informe será imposible de publicar entero. Pero cada vez que alguien lea una página, una persona archivada será recordada un poco más."
      ],
      choices: [
        { text: "Comenzar un nuevo expediente", action: "restart" }
      ]
    },
    final_sobrevive_publica: {
      title: "Final: Informe para nadie",
      location: "Epílogo",
      clock: "Días después",
      map: "bahia",
      ending: true,
      text: [
        "Escapas con quemaduras, fiebre y un cuaderno lleno de frases que cambian cuando no las miras. El faro sigue en pie, pero su giro es irregular, enfermo.",
        "Los periódicos rechazan tu crónica. Un editor te aconseja convertirla en ficción. Aceptas. La mentira literaria será la única forma de decir una verdad que no cabe en las actas.",
        "Algunas noches recibes telegramas sin remitente. Ya no los abres. Los archivas." 
      ],
      choices: [
        { text: "Comenzar un nuevo expediente", action: "restart" }
      ]
    },
    final_huida: {
      title: "Final: El tren equivocado",
      location: "Epílogo",
      clock: "00:30",
      map: "bahia",
      ending: true,
      text: [
        "Abandonas Bahía Negra antes de que la marea baje. El tren sale puntual, aunque no recuerdas haber comprado billete de vuelta.",
        "Al tercer túnel, el revisor te pide el nombre. No logras responder. Desde la ventanilla, a kilómetros de la costa, ves el faro negro girando en mitad del campo.",
        "No resolviste el caso. El caso aprendió a seguirte." 
      ],
      choices: [
        { text: "Comenzar un nuevo expediente", action: "restart" }
      ]
    },
    final_huida_maldita: {
      title: "Final: El sustituto",
      location: "Epílogo",
      clock: "Semanas después",
      map: "bahia",
      ending: true,
      text: [
        "Consigues huir. También consigue huir la mentira con tu altura. Durante semanas notas que alguien llega a los lugares cinco minutos antes que tú y deja una impresión impecable.",
        "Tus amigos empiezan a preferirlo. Tu firma aparece en documentos que no recuerdas. Una mañana, el espejo te devuelve una cara correcta, educada, vacía.",
        "La cámara no te archivó. Te sustituyó por una versión más fácil de creer." 
      ],
      choices: [
        { text: "Comenzar un nuevo expediente", action: "restart" }
      ]
    },
    final_archivado: {
      title: "Final: Clasificación 404",
      location: "Epílogo",
      clock: "No consta",
      map: "camara",
      ending: true,
      text: [
        "El fuego no prende. El expediente pasa la página por sí solo y escribe una conclusión limpia, administrativa, definitiva.",
        "Tu cuerpo sale de Bahía Negra, firma en la pensión y toma el tren. Pero tú permaneces en un frasco de agua negra, escuchando cómo otro usa tu voz para decir buenos días.",
        "En el archivo municipal, un funcionario estampa sobre tu carpeta el sello gastado: NO EXISTE." 
      ],
      choices: [
        { text: "Comenzar un nuevo expediente", action: "restart" }
      ]
    }
  }
};
