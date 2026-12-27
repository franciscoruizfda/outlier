# Montaje Doctor Valdivia V1. Tiempos de fuente aproximados; cortes.py los ajusta a la onda.
# (fuente, entra, sale, base, bloques, broll)  broll=(archivo, desde_palabra_idx | 'todo')
SEGS=[
 ('hook',15.45,19.50,1.2,[ [('S','No siempre necesitas'),('K','verte más joven')], [('S','necesitas'),('K','verte como eres')] ],None),
 ('problema',34.95,40.15,1.2,[ [('S','hay una diferencia entre'),('S','querer parecer a'),('K','otra persona')], [('S','y que tu imagen'),('K','acompañe'),('C','TU FORMA DE SER')] ],('b1','querer','persona')),
 ('problema',64.75,67.90,1.2,[ [('S','quizás te sientes'),('S','activa alegre y'),('K','llena de proyectos')] ],('b2',None,None)),
 ('problema',89.05,93.55,1.0,[ [('S','pero la caída de'),('S','las cejas los párpados'),('K','y la flacidez')], [('S','hacen que tu rostro'),('K','se vea'),('C','MÁS CANSADO')] ],('b3','las','cansado')),
 ('problema',137.95,141.15,1.2,[ [('S','y cuando piensas'),('S','en operarte aparece'),('K','otra preocupación')] ],None),
 ('problema',141.50,143.50,1.2,[ [('S','y si termino'),('S','con una cara'),('K','que no es'),('C','LA MÍA')] ],('b4',None,None)),
 ('solucion',20.15,24.35,1.2,[ [('S','por eso el objetivo'),('S','no es conseguir'),('K','una cara perfecta')], [('S','ni copiar el resultado'),('K','de otra paciente')] ],None,'centro'),
 ('solucion',51.65,55.30,1.2,[ [('S','cada rostro tiene'),('K','proporciones')], [('S','movimientos y'),('K','características'),('C','PROPIAS')] ],('b5',None,None)),
 ('solucion',84.00,85.90,1.0,[ [('S','no se trata de'),('S','estirar todo'),('K','por igual')] ],None),
 ('solucion',129.35,133.15,1.2,[ [('S','sino de analizar'),('S','qué zonas necesitan'),('K','tratamiento')], [('S','para recuperar'),('K','el equilibrio')] ],('b6',None,None)),
 ('solucion',140.15,142.20,1.2,[ [('S','y conservar tus'),('K','expresiones'),('C','NATURALES')] ],None),
 ('prueba',14.75,18.60,1.2,[ [('S','yo mismo evalúo'),('S','opero y acompaño'),('K','a mis pacientes')], [('S','en el'),('K','posoperatorio')] ],None),
 ('prueba',34.70,38.15,1.0,[ [('S','también explico'),('S','los riesgos y'),('K','las alternativas')], [('S','antes de'),('K','decidir')] ],None),
 ('prueba',61.30,64.30,1.2,[ [('S','para mí la confianza'),('S','empieza mucho'),('K','antes del quirófano')], [('S','y continúa'),('K','después')] ],('b7',None,None)),
 ('cta',18.10,23.80,1.2,[ [('S','si te identificas'),('K','con esto')], [('S','escríbeme'),('E','AQUÍ ABAJO')], [('S','y te cuento cómo'),('S','evaluamos tu caso'),('K','de manera'),('C','PERSONALIZADA')] ],None),
]
