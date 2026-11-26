/* PRÁCTICA 8.2.8: Controles del Hero (Pausa/Mute) y micro-audio en los botones */

/* Busco los elementos que voy a controlar */
const video = document.querySelector('.hero__video');
const botonPausa = document.getElementById('botonPausa');
const botonSonido = document.getElementById('botonSonido');

/* Volumen de los efectos: bajito (0.06 de 1) para no molestar a nadie */
const VOLUMEN_EFECTO = 0.06;

/* El contexto de audio se crea con el primer click (los navegadores no dejan sonar antes) */
let contextoAudio = null;

/* Genera un "bip" cortito sin necesitar ningún archivo de audio */
function sonar(frecuencia) {
    /* Si el navegador no soporta Web Audio, simplemente no suena y todo sigue funcionando */
    const MotorAudio = window.AudioContext || window.webkitAudioContext;
    if (!MotorAudio) return;

    if (!contextoAudio) contextoAudio = new MotorAudio();
    if (contextoAudio.state === 'suspended') contextoAudio.resume();

    const oscilador = contextoAudio.createOscillator();
    const ganancia = contextoAudio.createGain();
    const ahora = contextoAudio.currentTime;

    oscilador.type = 'sine';
    oscilador.frequency.value = frecuencia;

    /* Sube y baja el volumen rápido para que no se escuche el "clic" feo del corte */
    ganancia.gain.setValueAtTime(0.0001, ahora);
    ganancia.gain.exponentialRampToValueAtTime(VOLUMEN_EFECTO, ahora + 0.01);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.12);

    oscilador.connect(ganancia);
    ganancia.connect(contextoAudio.destination);
    oscilador.start(ahora);
    oscilador.stop(ahora + 0.13);
}

/* Le pone la animación de "presionado" al botón (la define el CSS) */
function pulsar(boton) {
    boton.classList.remove('hero__control--pulso');
    /* Esta línea fuerza al navegador a reiniciar la animación si se presiona rápido */
    void boton.offsetWidth;
    boton.classList.add('hero__control--pulso');
}

/* Actualiza el botón de pausa según el estado real del video */
function actualizarPausa() {
    const pausado = video.paused;
    /* aria-pressed = true significa "el video está pausado" */
    botonPausa.setAttribute('aria-pressed', String(pausado));
    botonPausa.setAttribute('aria-label', pausado ? 'Reanudar video' : 'Pausar video');
}

/* Actualiza el botón de sonido según el estado real del video */
function actualizarSonido() {
    const silenciado = video.muted;
    /* aria-pressed = true significa "el audio está silenciado" */
    botonSonido.setAttribute('aria-pressed', String(silenciado));
    botonSonido.setAttribute('aria-label', silenciado ? 'Activar audio del video' : 'Silenciar audio del video');
}

/* Botón de pausa / reanudar */
botonPausa.addEventListener('click', () => {
    if (video.paused) {
        /* play() si el navegador lo bloquea, no se rompe nada */
        video.play().catch(() => {});
        sonar(660);
    } else {
        video.pause();
        sonar(440);
    }
    pulsar(botonPausa);
});

/* Botón de silenciar / activar audio */
botonSonido.addEventListener('click', () => {
    video.muted = !video.muted;
    /* Tono agudo = audio activado, tono grave = silenciado */
    sonar(video.muted ? 330 : 880);
    pulsar(botonSonido);
});

/* Cuando termina la animación se quita la clase para poder repetirla */
[botonPausa, botonSonido].forEach((boton) => {
    boton.addEventListener('animationend', () => boton.classList.remove('hero__control--pulso'));
});

/* Si el estado del video cambia por otra razón, los botones se actualizan solos */
video.addEventListener('play', actualizarPausa);
video.addEventListener('pause', actualizarPausa);
video.addEventListener('volumechange', actualizarSonido);

/* Si la persona prefiere menos movimiento, el video arranca pausado */
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.pause();
}

/* Estado inicial de los botones */
actualizarPausa();
actualizarSonido();