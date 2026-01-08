
import { QuestionData } from './types';

export const MEMORIA_ADICIONAL = {
  "Investigadores Clave": "Gabriel de Prado, Aurora Martín, Ferran Codina (Equipo MAC-Ullastret).",
  "Descubrimientos Recientes": "El estudio de los cráneos enclavados confirma rituales de exhibición de poder bélico, no solo religioso.",
  "Dieta": "Estudios de isótopos (2018-2022) confirman preponderancia de cereales y leguminosas sobre la carne."
};

/**
 * ECO-MODE: BASE DE CONOCIMIENTO ESTÁTICA
 */
export const STATIC_KNOWLEDGE_BASE: Record<number, {
  keywords: string[];
  respuesta: { CAT: string; CAS: string };
}[]> = {
  1: [ // Muralla
    {
      keywords: ['alt', 'altura', 'mide', 'medida', 'alçada'],
      respuesta: {
        CAT: "La muralla té una alçada conservada d'uns 5 metres en alguns punts, però originalment podia superar els 8 metres amb la palissada superior.",
        CAS: "La muralla tiene una altura conservada de unos 5 metros en algunos puntos, pero originalmente podía superar los 8 metros con la empalizada superior."
      }
    },
    {
      keywords: ['any', 'segles', 'antiga', 'construir', 'año', 'siglo', 'antigua'],
      respuesta: {
        CAT: "La primera muralla es va construir al segle VI aC, tot i que la que veus ara correspon majoritàriament a la reforma del segle IV aC.",
        CAS: "La primera muralla se construyó en el siglo VI a.C., aunque la que ves ahora corresponde mayoritariamente a la reforma del siglo IV a.C."
      }
    }
  ],
  5: [ // Silos
    {
      keywords: ['profund', 'fons', 'mide', 'profundo', 'hondo'],
      respuesta: {
        CAT: "La profunditat varia, però algunes sitges poden arribar als 3 o 4 metres de profunditat excavats a la roca.",
        CAS: "La profundidad varía, pero algunos silos pueden llegar a los 3 o 4 metros de profundidad excavados en la roca."
      }
    },
    {
      keywords: ['persones', 'enterrar', 'cossos', 'personas', 'cuerpos', 'tumbas'],
      respuesta: {
        CAT: "No eren tombes. Tot i que a vegades, quan ja no s'usaven com a magatzem, s'hi llençaven deixalles o animals, la seva funció principal era guardar gra.",
        CAS: "No eran tumbas. Aunque a veces, cuando ya no se usaban como almacén, se tiraban desechos o animales, su función principal era guardar grano."
      }
    }
  ],
  10: [ // Castell
    {
      keywords: ['visitar', 'entrar', 'dins', 'dentro'],
      respuesta: {
        CAT: "El castell és una ruïna arqueològica i no es pot entrar 'dins' com un edifici modern, però pots passejar entre els seus murs lliurement.",
        CAS: "El castillo es una ruina arqueológica y no se puede entrar 'dentro' como un edificio moderno, pero puedes pasear entre sus muros libremente."
      }
    }
  ]
};

export const PREDEFINED_NARRATIVES: Record<number, { 
  titulo: { CAT: string, CAS: string }, 
  pregunta_detonante: { CAT: string, CAS: string },
  preguntas_sugeridas: { CAT: string[], CAS: string[] },
  variantes: { CAT: string[], CAS: string[] } 
}> = {
  1: {
    titulo: { CAT: "La muralla", CAS: "La muralla" },
    pregunta_detonante: { 
      CAT: "Què fa tan especial aquesta muralla?", 
      CAS: "¿Qué hace tan especial a esta muralla?" 
    },
    preguntas_sugeridas: {
      CAT: ["Quina alçada tenia?", "Qui l'atacava?", "Quant temps van trigar a fer-la?"],
      CAS: ["¿Qué altura tenía?", "¿Quién la atacaba?", "¿Cuánto tardaron en construirla?"]
    },
    variantes: {
      CAT: [
        "Aquesta muralla no és només pedra; és propaganda. Construïda per impressionar tant com per defensar, les seves torres de planta quadrada projectaven el poder dels Indiketes a quilòmetres de distància.",
        "Fixa't en la mida dels carreus. No es tractava només de protegir-se dels atacs veïns, sinó de demostrar riquesa. Un poble capaç de mobilitzar la força de treball per aixecar això era un poble a témer.",
        "El que veus és la reforma del segle IV aC, però sota els fonaments hi ha història antiga. Originalment superava els 8 metres d'alçada amb una palissada de fusta al cim. Imagina els sentinelles vigilant l'horitzó.",
        "La muralla té una doble funció: física i psicològica. El fossat exterior, que en alguns punts és monumental, obligava l'enemic a aturar-se just on els arquers els tenien a tir.",
        "No va ser destruïda per un setge, sinó desmantellada pacíficament o per ordre de Roma. Això ens diu que la seva fi va ser política, no militar. Les pedres que falten van servir per construir masies segles després."
      ],
      CAS: [
        "Esta muralla no es solo piedra; es propaganda. Construida para impresionar tanto como para defender, sus torres de planta cuadrada proyectaban el poder de los Indiketes a kilómetros de distancia.",
        "Fíjate en el tamaño de los sillares. No se trataba solo de protegerse de los ataques vecinos, sino de demostrar riqueza. Un pueblo capaz de movilizar la fuerza de trabajo para levantar esto era un pueblo al que temer.",
        "Lo que ves es la reforma del siglo IV a.C., pero bajo los cimientos hay historia antigua. Originalmente superaba los 8 metros de altura con una empalizada de madera en la cima. Imagina a los centinelas vigilando el horizonte.",
        "La muralla tiene una doble función: física y psicológica. El foso exterior, que en algunos puntos es monumental, obligaba al enemigo a detenerse justo donde los arqueros los tenían a tiro.",
        "No fue destruida por un asedio, sino desmantelada pacíficamente o por orden de Roma. Esto nos dice que su fin fue político, no militar. Las piedras que faltan sirvieron para construir masías siglos después."
      ]
    }
  },
  2: {
    titulo: { CAT: "La porta principal", CAS: "La puerta principal" },
    pregunta_detonante: { 
      CAT: "Com s'accedia a l'interior de la ciutat?", 
      CAS: "¿Cómo se accedía al interior de la ciudad?" 
    },
    preguntas_sugeridas: {
      CAT: ["Es tancaven les portes de nit?", "Com es defensaven les entrades?"],
      CAS: ["¿Cerraban las puertas de noche?", "¿Cómo se defendían las entradas?"]
    },
    variantes: {
      CAT: [
        "La porta principal estava dissenyada com un embut mortal. Si aconseguies trencar la fusta, entraves en un passadís estret on els defensors et podien atacar des de dalt per tres costats diferents.",
        "Observa les roderes a terra. Són les marques originals dels carros que portaven gra i mercaderies. Aquest llindar ha estat creuat per milers de persones durant segles de comerç.",
        "Les portes no eren només forats al mur. Tenien sistemes complexos de tancament i bastides superiors per llançar projectils. Era el punt més vulnerable, i per tant, el més fortificat.",
        "Aquí es cobraven impostos. Tothom que entrava a Ullastret per comerciar havia de passar per aquest control. Era la duana de l'antiguitat ibèrica.",
        "Hi havia rituals de pas a l'entrada. Sovint es col·locaven cranis de llop o d'enemics vençuts sobre la llinda per espantar els mals esperits i els visitants indesitjats."
      ],
      CAS: [
        "La puerta principal estaba diseñada como un embudo mortal. Si lograbas romper la madera, entrabas en un pasillo estrecho donde los defensores te podían atacar desde arriba por tres lados distintos.",
        "Observa las roderas en el suelo. Son las marcas originales de los carros que traían grano y mercancías. Este umbral ha sido cruzado por miles de personas durante siglos de comercio.",
        "Las puertas no eran solo agujeros en el muro. Tenían sistemas complejos de cierre y bastidas superiores para lanzar proyectiles. Era el punto más vulnerable, y por tanto, el más fortificado.",
        "Aquí se cobraban impuestos. Todo el que entraba a Ullastret para comerciar debía pasar por este control. Era la aduana de la antigüedad ibérica.",
        "Había rituales de paso en la entrada. A menudo se colocaban cráneos de lobo o de enemigos vencidos sobre el dintel para espantar a los malos espíritus y a los visitantes indeseados."
      ]
    }
  },
  3: {
    titulo: { CAT: "L'urbanisme de la ciutat", CAS: "El urbanismo de la ciudad" },
    pregunta_detonante: { 
      CAT: "Per què dieu que Ullastret era una vertadera ciutat?", 
      CAS: "¿Por qué decís que Ullastret era una verdadera ciudad?" 
    },
    preguntas_sugeridas: {
      CAT: ["Hi havia clavegueram?", "Tots els carrers eren iguals?"],
      CAS: ["¿Había alcantarillado?", "¿Todas las calles eran iguales?"]
    },
    variantes: {
      CAT: [
        "Ullastret no era un poblat caòtic; era una ciutat planificada. Carrers rectes, illes de cases regulars i un sistema de desguàs d'aigües residuals que sorprèn per la seva època.",
        "Fixa't com els carrers principals condueixen a les zones altes, on hi havia els temples i les cases nobles. L'urbanisme reflectia la jerarquia social: els poderosos a dalt, el poble a baix.",
        "El carrer on ets ara estava pavimentat amb còdols i ceràmica triturada. Això evitava que es convertís en un fangar quan plovia. Els ibers eren grans enginyers civils.",
        "Les cases compartien parets mitgeres, com en les ciutats modernes adossades. Això estalviava material i mantenia l'escalfor a l'hivern. Tot estava pensat per l'eficiència.",
        "Hi havia espais públics i privats ben definits. No només cases, sinó tallers, magatzems comunitaris i places de reunió. Era un centre urbà complet que articulava tot el territori."
      ],
      CAS: [
        "Ullastret no era un poblado caótico; era una ciudad planificada. Calles rectas, manzanas de casas regulares y un sistema de desagüe de aguas residuales que sorprende para su época.",
        "Fíjate cómo las calles principales conducen a las zonas altas, donde estaban los templos y las casas nobles. El urbanismo reflejaba la jerarquía social: los poderosos arriba, el pueblo abajo.",
        "La calle donde estás ahora estaba pavimentada con guijarros y cerámica triturada. Esto evitaba que se convirtiera en un barrizal cuando llovía. Los íberos eran grandes ingenieros civiles.",
        "Las casas compartían paredes medianeras, como en las ciudades modernas adosadas. Esto ahorraba material y mantenía el calor en invierno. Todo estaba pensado para la eficiencia.",
        "Había espacios públicos y privados bien definidos. No solo casas, sino talleres, almacenes comunitarios y plazas de reunión. Era un centro urbano completo que articulaba todo el territorio."
      ]
    }
  },
  4: {
    titulo: { CAT: "La cisterna", CAS: "La cisterna" },
    pregunta_detonante: { 
      CAT: "Com aconseguien guardar aigua per a les emergències?", 
      CAS: "¿Cómo lograban guardar agua para las emergencias?" 
    },
    preguntas_sugeridas: {
      CAT: ["D'on treien l'aigua?", "Es podia beure?"],
      CAS: ["¿De dónde sacaban el agua?", "¿Era potable?"]
    },
    variantes: {
      CAT: [
        "Estàs davant d'una obra mestra d'impermeabilització. Excavada a la roca viva i recoberta amb un morter especial, aquesta cisterna podia mantenir l'aigua potable durant mesos de setge.",
        "L'aigua de pluja es recollia de les teulades i es canalitzava fins aquí. Tenien sistemes de decantació per filtrar la brutícia abans que l'aigua entrés al dipòsit.",
        "Aquesta no era l'única font d'aigua. La ciutat tenia diverses cisternes estratègiques. L'aigua era poder, i controlar-la assegurava la supervivència de la comunitat.",
        "La forma rectangular i els blocs de pedra picada (calcària de Clots de Sant Julià) demostren una tècnica avançada, influenciada potser pels contactes amb grecs i púnics.",
        "Imagina l'eco a l'interior quan estava buida. En temps de pau era un recurs; en temps de guerra, era la diferència entre la vida i la mort per deshidratació."
      ],
      CAS: [
        "Estás ante una obra maestra de impermeabilización. Excavada en la roca viva y recubierta con un mortero especial, esta cisterna podía mantener el agua potable durante meses de asedio.",
        "El agua de lluvia se recogía de los tejados y se canalizaba hasta aquí. Tenían sistemas de decantación para filtrar la suciedad antes de que el agua entrara al depósito.",
        "Esta no era la única fuente de agua. La ciudad tenía varias cisternas estratégicas. El agua era poder, y controlarla aseguraba la supervivencia de la comunidad.",
        "La forma rectangular y los bloques de piedra picada (caliza de Clots de Sant Julià) demuestran una técnica avanzada, influenciada quizás por los contactos con griegos y púnicos.",
        "Imagina el eco en el interior cuando estaba vacía. En tiempos de paz era un recurso; en tiempos de guerra, era la diferencia entre la vida y la muerte por deshidratación."
      ]
    }
  },
  5: {
    titulo: { CAT: "Les sitges", CAS: "Los silos" },
    pregunta_detonante: { 
      CAT: "Quina funció tenien aquests forats al terra?", 
      CAS: "¿Qué función tenían estos agujeros en el suelo?" 
    },
    preguntas_sugeridas: {
      CAT: ["Es feien servir per amagar coses?", "Quant gra hi cabia?"],
      CAS: ["¿Se usaban para esconder cosas?", "¿Cuánto grano cabía?"]
    },
    variantes: {
      CAT: [
        "Aquests forats són la 'nevera' de l'edat del ferro. Un cop plens de gra, es segellaven hermèticament. La manca d'oxigen matava els insectes i conservava el cereal durant anys.",
        "Ullastret era una potència agrícola. El nombre de sitges que veus indica que produïen molt més del que consumien. L'excedent es venia als grecs d'Empúries a canvi de vi i ceràmica de luxe.",
        "Quan una sitja es feia malbé per la humitat, es reutilitzava com a abocador. Gràcies a això, els arqueòlegs hi han trobat restes de menjar, eines trencades i ossos que ens expliquen la vida diària.",
        "Alguns d'aquests forats amaguen secrets més foscos. En moments excepcionals, s'han trobat restes humanes llançades a l'interior, potser criminals o enemics, sense el ritual funerari habitual.",
        "Caminar per aquí és caminar sobre un banc de reserves. La riquesa d'Ullastret no era l'or, era el blat. Qui controlava les sitges, controlava la política."
      ],
      CAS: [
        "Estos agujeros son la 'nevera' de la Edad del Hierro. Una vez llenos de grano, se sellaban herméticamente. La falta de oxígeno mataba a los insectos y conservaba el cereal durante años.",
        "Ullastret era una potencia agrícola. El número de silos que ves indica que producían mucho más de lo que consumían. El excedente se vendía a los griegos de Empúries a cambio de vino y cerámica de lujo.",
        "Cuando un silo se estropeaba por la humedad, se reutilizaba como vertedero. Gracias a esto, los arqueólogos han encontrado restos de comida, herramientas rotas y huesos que nos explican la vida diaria.",
        "Algunos de estos agujeros esconden secretos más oscuros. En momentos excepcionales, se han encontrado restos humanos arrojados al interior, quizás criminales o enemigos, sin el ritual funerario habitual.",
        "Caminar por aquí es caminar sobre un banco de reservas. La riqueza de Ullastret no era el oro, era el trigo. Quien controlaba los silos, controlaba la política."
      ]
    }
  },
  6: {
    titulo: { CAT: "L'edifici aristocràtic", CAS: "El edificio aristocrático" },
    pregunta_detonante: { 
      CAT: "Qui vivia en aquesta gran casa i què la feia única?", 
      CAS: "¿Quién vivía en esta gran casa y qué la hacía única?" 
    },
    preguntas_sugeridas: {
      CAT: ["Quants esclaus tenien?", "Què són les ofrenes fundacionals?"],
      CAS: ["¿Cuántos esclavos tenían?", "¿Qué son las ofrendas fundacionales?"]
    },
    variantes: {
      CAT: [
        "Aquesta casa és un palau comparada amb la resta. Té patis interiors, múltiples habitacions i fins i tot una entrada privada directa a la muralla. Aquí vivia el cabdill o una família dominant.",
        "Sota els terres d'aquesta casa s'han trobat 'ofrenes fundacionals': petits vasos enterrats amb sacrificis d'animals per demanar protecció als déus abans de construir la llar.",
        "La mida importa. Mentre una casa normal feia 40m², aquest complex supera els 800m². És la prova física de la desigualtat social a la societat ibèrica.",
        "Aquí s'han trobat les ceràmiques gregues més fines de tot el jaciment. Els habitants d'aquesta casa bevien vi importat en copes de luxe mentre la resta bevia cervesa en vasos locals.",
        "L'accés directe a la muralla suggereix que el propietari no només era ric, sinó que tenia responsabilitats militars. En cas d'atac, ell dirigia la defensa des de dalt."
      ],
      CAS: [
        "Esta casa es un palacio comparada con el resto. Tiene patios interiores, múltiples habitaciones e incluso una entrada privada directa a la muralla. Aquí vivía el caudillo o una familia dominante.",
        "Bajo los suelos de esta casa se han encontrado 'ofrendas fundacionales': pequeños vasos enterrados con sacrificios de animales para pedir protección a los dioses antes de construir el hogar.",
        "El tamaño importa. Mientras una casa normal medía 40m², este complejo supera los 800m². Es la prueba física de la desigualdad social en la sociedad ibérica.",
        "Aquí se han encontrado las cerámicas griegas más finas de todo el yacimiento. Los habitantes de esta casa bebían vino importado en copas de lujo mientras el resto bebía cerveza en vasos locales.",
        "El acceso directo a la muralla sugiere que el propietario no solo era rico, sino que tenía responsabilidades militares. En caso de ataque, él dirigía la defensa desde arriba."
      ]
    }
  },
  7: {
    titulo: { CAT: "La vida quotidiana", CAS: "La vida cotidiana" },
    pregunta_detonante: { 
      CAT: "Com vivia la majoria de la població?", 
      CAS: "¿Cómo vivía la mayoría de la población?" 
    },
    preguntas_sugeridas: {
      CAT: ["Què menjaven?", "On dormien?"],
      CAS: ["¿Qué comían?", "¿Dónde dormían?"]
    },
    variantes: {
      CAT: [
        "La majoria de la gent vivia en cases modestes d'una o dues habitacions. La vida es feia al carrer o als porxos. Dins només s'hi anava a dormir o a refugiar-se del fred.",
        "El foc a terra era el centre de la llar. No hi havia ximeneies com les d'ara; el fum sortia per finestres petites o pel sostre. L'ambient interior devia ser fosc i fumat.",
        "Dormien en màrfegues d'espart o palla elevades del terra. No tenien mobles com nosaltres; caixes de fusta i prestatges a les parets eren tot el seu mobiliari.",
        "La dieta era bàsicament vegetariana: farinetes de cereals, llegums i fruita seca. La carn era un luxe reservat per a festes o rituals, tot i que tenien cabres i ovelles.",
        "Les dones teixien la llana a casa. S'han trobat centenars de pesos de teler (pondera) en aquestes habitacions. La producció tèxtil era una indústria domèstica clau."
      ],
      CAS: [
        "La mayoría de la gente vivía en casas modestas de una o dos habitaciones. La vida se hacía en la calle o en los porches. Dentro solo se iba a dormir o a refugiarse del frío.",
        "El fuego en el suelo era el centro del hogar. No había chimeneas como las de ahora; el humo salía por ventanas pequeñas o por el techo. El ambiente interior debía ser oscuro y ahumado.",
        "Dormían en esteras de esparto o paja elevadas del suelo. No tenían muebles como nosotros; cajas de madera y estantes en las paredes eran todo su mobiliario.",
        "La dieta era básicamente vegetariana: gachas de cereales, legumbres y frutos secos. La carne era un lujo reservado para fiestas o rituales, aunque tenían cabras y ovejas.",
        "Las mujeres tejían la lana en casa. Se han encontrado cientos de pesas de telar (pondera) en estas habitaciones. La producción textil era una industria doméstica clave."
      ]
    }
  },
  8: {
    titulo: { CAT: "Els temples", CAS: "Los templos" },
    pregunta_detonante: { 
      CAT: "A quins déus resaven en aquests temples?", 
      CAS: "¿A qué dioses rezaban en estos templos?" 
    },
    preguntas_sugeridas: {
      CAT: ["Feien sacrificis?", "Qui podia entrar als temples?"],
      CAS: ["¿Hacían sacrificios?", "¿Quién podía entrar?"]
    },
    variantes: {
      CAT: [
        "Aquí dalt, a l'acròpolis, els temples dominaven la ciutat. No entrava tothom; eren espais reservats als sacerdots. El poble participava en rituals a l'exterior, a les places.",
        "S'han trobat restes de cranis enclavats. Aquest ritual cèltic, que consistia a exhibir el cap d'un enemic o avantpassat il·lustre, demostra que la religió i la guerra anaven de la mà.",
        "Adoraven forces de la natura i déus locals, però també van adoptar divinitats mediterrànies com Demèter (deessa de l'agricultura) gràcies al contacte amb els grecs.",
        "Els temples estaven pintats de colors vius, vermells i blancs. No eren ruïnes grises; eren fars visuals que es veien des de tota la plana empordanesa.",
        "El sacrifici d'animals era comú. La sang es vessava per apaivagar els déus, i la carn es consumia després en banquets comunitaris. Res es desaprofitava."
      ],
      CAS: [
        "Aquí arriba, en la acrópolis, los templos dominaban la ciudad. No entraba todo el mundo; eran espacios reservados a los sacerdotes. El pueblo participaba en rituales en el exterior, en las plazas.",
        "Se han encontrado restos de cráneos enclavados. Este ritual céltico, que consistía en exhibir la cabeza de un enemigo o antepasado ilustre, demuestra que la religión y la guerra iban de la mano.",
        "Adoraban fuerzas de la naturaleza y dioses locales, pero también adoptaron divinidades mediterráneas como Deméter (diosa de la agricultura) gracias al contacto con los griegos.",
        "Los templos estaban pintados de colores vivos, rojos y blancos. No eran ruinas grises; eran faros visuales que se veían desde toda la llanura ampurdanesa.",
        "El sacrificio de animales era común. La sangre se derramaba para apaciguar a los dioses, y la carne se consumía después en banquetes comunitarios. Nada se desperdiciaba."
      ]
    }
  },
  9: {
    titulo: { CAT: "L'Illa d'en Reixac", CAS: "La Illa d’en Reixac" },
    pregunta_detonante: { 
      CAT: "Quina relació hi ha entre aquest turó i aquell d'allà davant?", 
      CAS: "¿Qué relación hay entre esta colina y aquella de enfrente?" 
    },
    preguntas_sugeridas: {
      CAT: ["Hi havia ponts?", "Es podia navegar?"],
      CAS: ["¿Había puentes?", "¿Se podía navegar?"]
    },
    variantes: {
      CAT: [
        "Allò que veus allà davant, l'Illa d'en Reixac, era la 'segona meitat' de la ciutat. Ullastret era una metròpoli dual, amb dos nuclis separats per l'aigua de l'estany.",
        "Avui veus camps de conreu, però fa 2.300 anys tot això era aigua. Un gran estany envoltava els turons, convertint Ullastret en una illa-fortalesa gairebé inexpugnable.",
        "Es comunicaven amb barques de fusta de fons pla. El comerç fluvial era vital; des d'aquí podien arribar al mar i connectar amb les rutes comercials de la Mediterrània.",
        "L'Illa d'en Reixac va créixer quan el Puig de Sant Andreu (on som ara) va quedar petit. La ciutat es va expandir, demostrant l'èxit demogràfic dels Indiketes.",
        "L'estany va ser dessecat al segle XIX per guanyar terres de conreu, però la seva empremta encara marca el paisatge. L'aigua va ser la seva millor defensa i la seva autopista comercial."
      ],
      CAS: [
        "Aquello que ves enfrente, la Illa d’en Reixac, era la 'segunda mitad' de la ciudad. Ullastret era una metrópolis dual, con dos núcleos separados por el agua del lago.",
        "Hoy ves campos de cultivo, pero hace 2.300 años todo esto era agua. Un gran lago rodeaba las colinas, convirtiendo Ullastret en una isla-fortaleza casi inexpugnable.",
        "Se comunicaban con barcas de madera de fondo plano. El comercio fluvial era vital; desde aquí podían llegar al mar y conectar con las rutas comerciales del Mediterráneo.",
        "La Illa d’en Reixac creció cuando el Puig de Sant Andreu (donde estamos) se quedó pequeño. La ciudad se expandió, demostrando el éxito demográfico de los Indiketes.",
        "El lago fue desecado en el siglo XIX para ganar tierras de cultivo, pero su huella aún marca el paisaje. El agua fue su mejor defensa y su autopista comercial."
      ]
    }
  },
  10: {
    titulo: { CAT: "El castell carolingi", CAS: "El castillo carolingio" },
    pregunta_detonante: { 
      CAT: "Què hi fa un castell medieval aquí dalt?", 
      CAS: "¿Qué hace un castillo medieval aquí arriba?" 
    },
    preguntas_sugeridas: {
      CAT: ["Qui el va construir?", "Es pot visitar per dins?"],
      CAS: ["¿Quién lo construyó?", "¿Se puede visitar por dentro?"]
    },
    variantes: {
      CAT: [
        "Això és un salt en el temps. Mil anys després que els ibers marxessin, els carolingis van aprofitar les velles muralles per construir aquest castell de frontera.",
        "Aquest 'Castellum Uellosos' vigilava la frontera amb l'Islam al sud. Les pedres dels ibers es van reutilitzar per defensar-se de nous enemics en una època totalment diferent.",
        "Fixa't en la forma trapezoïdal. No és un castell típic. Es va adaptar a la torre ibèrica preexistent que hi havia sota. L'estratègia militar no canvia, només la tecnologia.",
        "A l'interior d'aquest recinte medieval s'hi va construir una església preromànica. La sacralitat del lloc es va mantenir, canviant els déus ibers pel Déu cristià.",
        "És el testimoni final de l'ocupació d'aquest turó. Després d'aquest castell, el lloc va caure en l'oblit fins que els arqueòlegs el van despertar al segle XX."
      ],
      CAS: [
        "Esto es un salto en el tiempo. Mil años después de que los íberos se marcharan, los carolingios aprovecharon las viejas murallas para construir este castillo de frontera.",
        "Este 'Castellum Uellosos' vigilaba la frontera con el Islam al sur. Las piedras de los íberos se reutilizaron para defenderse de nuevos enemigos en una época totalmente distinta.",
        "Fíjate en la forma trapezoidal. No es un castillo típico. Se adaptó a la torre ibérica preexistente que había debajo. La estrategia militar no cambia, solo la tecnología.",
        "En el interior de este recinto medieval se construyó una iglesia prerrománica. La sacralidad del lugar se mantuvo, cambiando los dioses íberos por el Dios cristiano.",
        "Es el testimonio final de la ocupación de esta colina. Después de este castillo, el lugar cayó en el olvido hasta que los arqueólogos lo despertaron en el siglo XX."
      ]
    }
  }
};

export const SITE_CONTEXT_DATA = {
  datos_generales: {
    nombre: "Ciutat Ibèrica d'Ullastret",
    tribu: "Indiketes",
    cronologia: "S. VI aC - II aC",
    extension: "El núcleo urbano más grande del mundo íbero en Cataluña."
  }
};

export const QUESTIONS: QuestionData[] = [
  { 
    id: 1, 
    fase: '1', 
    zona: { CAT: 'La muralla', CAS: 'La muralla' }, 
    lat: 42.005821294472334, 
    lng: 3.0781308994023266, 
    pregunta: { CAT: "Què fa única la muralla d'Ullastret?", CAS: "¿Qué hace única la muralla de Ullastret?" }, 
    respuestaEsperada: { CAT: "Funció propagandística i monumentalitat", CAS: "Función propagandística y monumentalidad" }, 
    contexto_experto: "Utilitza les 5 variants del motor de memòria per explicar la seva funció.",
    audio_vibe: 'WAR',
    dilemma: {
      title: { CAT: "El Dilema del Caudillo", CAS: "El Dilema del Caudillo" },
      context: { 
        CAT: "Veus pols a l'horitzó. Un grup d'agricultors corre cap a la porta, però els enemics són a prop.", 
        CAS: "Ves polvo en el horizonte. Un grupo de agricultores corre hacia la puerta, pero los enemigos están cerca." 
      },
      options: {
        A: { 
          text: { CAT: "Tancar la porta (Seguretat)", CAS: "Cerrar la puerta (Seguridad)" }, 
          consequence: { CAT: "Has sacrificat els teus per salvar la ciutat. La teva consciència pesarà, però la muralla ha resistit.", CAS: "Has sacrificado a los tuyos para salvar la ciudad. Tu conciencia pesará, pero la muralla ha resistido." } 
        },
        B: { 
          text: { CAT: "Esperar i arriscar (Honor)", CAS: "Esperar y arriesgar (Honor)" }, 
          consequence: { CAT: "Els has salvat, però l'enemic ha aprofitat l'obertura. La batalla ara és dins els carrers.", CAS: "Los has salvado, pero el enemigo ha aprovechado la apertura. La batalla ahora es dentro de las calles." } 
        }
      }
    }
  },
  { id: 2, fase: '1', zona: { CAT: 'La porta principal', CAS: 'La puerta principal' }, lat: 42.00549420689821, lng: 3.0781500376297526, pregunta: { CAT: "Com eren els accessos a la ciutat?", CAS: "¿Cómo eran los accesos a la ciudad?" }, respuestaEsperada: { CAT: "Accessos per a carros i vianants", CAS: "Accesos para carros y peatones" }, contexto_experto: "Enfoca't en l'accés tàctic de les portes secundàries.", audio_vibe: 'WAR' },
  { id: 3, fase: '1', zona: { CAT: "L'urbanisme de la ciutat", CAS: "El urbanismo de la ciudad" }, lat: 42.005517908952264, lng: 3.0787178045754287, pregunta: { CAT: "Per què anomenem Ullastret una 'ciutat'?", CAS: "¿Por qué llamamos a Ullastret una 'ciudad'?" }, respuestaEsperada: { CAT: "Estructura urbana consolidada i planificada", CAS: "Estructura urbana consolidada y planificada" }, contexto_experto: "Parla de la comunicació àgil entre carrers.", audio_vibe: 'DOMESTIC' },
  { 
    id: 4, 
    fase: '2', 
    zona: { CAT: 'La cisterna', CAS: 'La cisterna' }, 
    lat: 42.00536549586374, 
    lng: 3.078753739927191, 
    pregunta: { CAT: "Com conservaven l'aigua en emergències?", CAS: "¿Cómo conservaban el agua en emergencias?" }, 
    respuestaEsperada: { CAT: "Cisternes impermeabilitzades i cobertes", CAS: "Cisternas impermeabilizadas y cubiertas" }, 
    contexto_experto: "Menciona l'encaix del brocal i el morter de picadís.",
    audio_vibe: 'WATER',
    dilemma: {
      title: { CAT: "La Sequera", CAS: "La Sequía" },
      context: { 
        CAT: "Fa mesos que no plou. La cisterna està a la meitat. Els nobles exigeixen aigua per al bestiar.", 
        CAS: "Hace meses que no llueve. La cisterna está a la mitad. Los nobles exigen agua para el ganado." 
      },
      options: {
        A: { 
          text: { CAT: "Racionar a tothom per igual", CAS: "Racionar a todos por igual" }, 
          consequence: { CAT: "Els nobles estan furiosos i amenacen el teu lideratge, però el poble sobreviu.", CAS: "Los nobles están furiosos y amenazan tu liderazgo, pero el pueblo sobrevive." } 
        },
        B: { 
          text: { CAT: "Prioritzar l'elit i els guerrers", CAS: "Priorizar a la élite y guerreros" }, 
          consequence: { CAT: "Tens l'exèrcit fort, però la població emmalalteix. El silenci als carrers és aterrador.", CAS: "Tienes el ejército fuerte, pero la población enferma. El silencio en las calles es aterrador." } 
        }
      }
    }
  },
  { id: 5, fase: '2', zona: { CAT: 'Les sitges', CAS: 'Los silos' }, lat: 42.00516219916894, lng: 3.078682661389114, pregunta: { CAT: "Per a què servien les sitges excavades?", CAS: "¿Para qué servían los silos excavados?" }, respuestaEsperada: { CAT: "Emmagatzemar excedents de cereal", CAS: "Almacenar excedentes de cereal" }, contexto_experto: "Explica la forma d'ampolla i el segellat amb fang.", audio_vibe: 'DOMESTIC' },
  { 
    id: 6, 
    fase: '2', 
    zona: { CAT: "L'edifici aristocràtic", CAS: "El edificio aristocrático" }, 
    lat: 42.006903703000624, 
    lng: 3.0786505454676862, 
    pregunta: { CAT: "Quina singularitat té l'edifici de les elits?", CAS: "¿Qué singularidad tiene el edificio de las élites?" }, 
    respuestaEsperada: { CAT: "Porta privada a la muralla i grans dimensions", CAS: "Puerta privada en la muralla y grandes dimensiones" }, 
    contexto_experto: "Parla de les ofrenes fundacionals sota els paviments.", 
    audio_vibe: 'DOMESTIC',
  },
  { id: 7, fase: '2', zona: { CAT: 'La vida quotidiana', CAS: 'La vida cotidiana' }, lat: 42.00602000838213, lng: 3.0784550040393697, pregunta: { CAT: "Com vivia la majoria de la població?", CAS: "¿Cómo vivía la mayoría de la población?" }, respuestaEsperada: { CAT: "Cases estàndard amb porxos exteriors", CAS: "Casas estándar con porches exteriores" }, contexto_experto: "Descriu els materials (base de pedra i tovots de fang)." },
  { 
    id: 8, 
    fase: '3', 
    zona: { CAT: 'Els temples', CAS: 'Los templos' }, 
    lat: 42.00586143171447, 
    lng: 3.0790394078224224, 
    pregunta: { CAT: "Què sabem de la religió dels indiketes?", CAS: "¿Qué sabemos de la religión de los indiketes?" }, 
    respuestaEsperada: { CAT: "Religió animalística i adopció de déus mediterranis", CAS: "Religión animalística y adopción de dioses mediterráneos" }, 
    contexto_experto: "Menciona a Bes i Demèter.",
    audio_vibe: 'SACRED',
    dilemma: {
      title: { CAT: "L'Ofrena", CAS: "La Ofrenda" },
      context: { 
        CAT: "La collita ha estat dolenta. El sacerdot demana sacrificar els últims sacs de gra als déus.", 
        CAS: "La cosecha ha sido mala. El sacerdote pide sacrificar los últimos sacos de grano a los dioses." 
      },
      options: {
        A: { 
          text: { CAT: "Fer l'ofrena (Fe)", CAS: "Hacer la ofrenda (Fe)" }, 
          consequence: { CAT: "La gana apreta, però l'esperança espiritual manté la comunitat unida.", CAS: "El hambre aprieta, pero la esperanza espiritual mantiene unida a la comunidad." } 
        },
        B: { 
          text: { CAT: "Repartir el gra (Pragmatisme)", CAS: "Repartir el grano (Pragmatismo)" }, 
          consequence: { CAT: "La gent menja avui, però tenen por del càstig diví. Els murmuris contra tu creixen.", CAS: "La gente come hoy, pero temen el castigo divino. Los murmullos contra ti crecen." } 
        }
      }
    }
  },
  { id: 9, fase: '3', zona: { CAT: "L'Illa d'en Reixac", CAS: "La Illa d’en Reixac" }, lat: 42.00612066959387, lng: 3.0797000200952396, pregunta: { CAT: "Què vol dir que Ullastret era una ciutat dual?", CAS: "¿Qué significa que Ullastret era una ciudad dual?" }, respuestaEsperada: { CAT: "Dos nuclis: el Puig i l'Illa d'en Reixac", CAS: "Dos núcleos: el Puig y la Illa d’en Reixac" }, contexto_experto: "Parla de l'estany navegable ara dessecat.", audio_vibe: 'WATER' },
  { id: 10, fase: '3', zona: { CAT: 'El castell carolingi', CAS: 'El castillo carolingio' }, lat: 42.00586018169881, lng: 3.0797789527916226, pregunta: { CAT: "On s'alça el Castellum Uellosos?", CAS: "¿Dónde se alza el Castellum Uellosos?" }, respuestaEsperada: { CAT: "Sobre les ruïnes ibèriques", CAS: "Sobre las ruinas ibéricas" }, contexto_experto: "Explica la reutilització de la torre ibèrica.", audio_vibe: 'WAR' }
];
