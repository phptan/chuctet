import { Config } from './Config.js';
import { Particle } from './Particle.js';

export class Scene {
    constructor() {
        this.canvas = document.getElementById('canvas-container');
        this.ctx = this.canvas.getContext('2d');

        // UI Elements
        this.btn = document.getElementById('interaction-btn');
        this.progressCircle = document.querySelector('.progress-ring__circle');
        this.startScreen = document.getElementById('start-screen');
        this.messageContainer = document.getElementById('message-container');
        this.messageText = document.getElementById('message-text');
        this.audio = document.getElementById('bgMusic');
        this.subtitle = document.getElementById('finale-subtitle');

        // State
        this.state = 'IDLE';
        this.holdStartTime = 0;
        this.holdRafId = null;
        this.particles = [];
        this.animationFrameId = null;
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());

        this.initEvents();
        this.initBackgroundParticles();
        this.animate();
    }

    resize() {
        const prevW = this.width;
        const prevH = this.height;

        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;

        const scaleX = this.width / prevW;
        const scaleY = this.height / prevH;

        if (this.particles.length > 0 && this.state !== 'IDLE') {
            this.particles.forEach(p => {
                p.x *= scaleX;
                p.y *= scaleY;
            });
        }

        if (this.state === 'IDLE') {
            this.initBackgroundParticles();
        } else if (this.state === 'FINALE') {
            this.calculateFinaleTargets();
        }
    }

    initBackgroundParticles() {
        this.particles = [];
        for (let i = 0; i < 300; i++) {
            this.particles.push(new Particle(
                Math.random() * this.width,
                Math.random() * this.height,
                'normal',
                this.width,
                this.height
            ));
        }
    }

    animate = () => {
        this.ctx.fillStyle = 'rgba(5, 5, 5, 0.2)';
        this.ctx.fillRect(0, 0, this.width, this.height);

        this.particles.forEach(p => {
            p.update(this.state, this.width, this.height);
            p.draw(this.ctx, this.state);
        });

        this.animationFrameId = requestAnimationFrame(this.animate);
    }

    initEvents() {
        const onHoldStart = (e) => {
            if (this.state !== 'IDLE') return;
            e.preventDefault();

            this.holdStartTime = Date.now();
            this.state = 'HOLDING';
            this.btn.classList.add('shaking');

            const checkHold = () => {
                if (this.state !== 'HOLDING') return;

                const elapsed = Date.now() - this.holdStartTime;
                const progress = Math.min((elapsed / Config.HOLD_DURATION) * 100, 100);
                this.setProgress(progress);

                if (progress >= 100) {
                    this.triggerBigBang();
                } else {
                    this.holdRafId = requestAnimationFrame(checkHold);
                }
            };
            this.holdRafId = requestAnimationFrame(checkHold);
        };

        const onHoldEnd = () => {
            if (this.state === 'HOLDING') {
                this.state = 'IDLE';
                cancelAnimationFrame(this.holdRafId);
                this.setProgress(0);
                this.btn.classList.remove('shaking');
            }
        };

        this.btn.addEventListener('mousedown', onHoldStart);
        this.btn.addEventListener('touchstart', onHoldStart);
        window.addEventListener('mouseup', onHoldEnd);
        window.addEventListener('touchend', onHoldEnd);
    }

    setProgress(percent) {
        const offset = Config.CIRCUMFERENCE - (percent / 100) * Config.CIRCUMFERENCE;
        this.progressCircle.style.strokeDashoffset = offset;
    }

    triggerBigBang() {
        this.state = 'EXPLODED';
        cancelAnimationFrame(this.holdRafId);

        gsap.to(this.startScreen, {
            opacity: 0, duration: 0.5, onComplete: () => {
                this.startScreen.style.display = 'none';
            }
        });

        // Play Audio (Fixed logic to play from assets)
        this.audio.play().catch(console.error);

        const cx = this.width / 2;
        const cy = this.height / 2;
        for (let i = 0; i < 1500; i++) {
            this.particles.push(new Particle(cx, cy, 'explode', this.width, this.height));
        }

        setTimeout(() => this.startMessageSequence(), 2500);
    }

    startMessageSequence() {
        this.state = 'MESSAGING';
        const [msg1, msg2] = Config.MESSAGES;

        const tl = gsap.timeline();
        tl.to(this.messageContainer, { opacity: 1, duration: 1 });

        tl.add(() => {
            this.typeText(msg1, () => {
                gsap.to(this.messageText, {
                    opacity: 0, delay: 3, duration: 1, onComplete: () => {
                        this.messageText.innerHTML = "";
                        this.messageText.style.opacity = 1;
                        this.typeText(msg2, () => {
                            setTimeout(() => this.startFinale(), 4000);
                        });
                    }
                });
            });
        });
    }

    typeText(text, callback) {
        this.messageText.innerHTML = text.split(" ").map(word => `<span style="opacity:0; display:inline-block; margin-right:5px;">${word}</span>`).join("");

        gsap.to("#message-text span", {
            opacity: 1, y: 0, duration: 1.5, stagger: 0.15, ease: "power2.out", onComplete: callback
        });
    }

    startFinale() {
        this.state = 'FINALE';
        gsap.to(this.messageContainer, { opacity: 0, duration: 2 });
        gsap.to(this.subtitle, { opacity: 1, duration: 3, delay: 1, ease: 'power2.inOut' });
        this.calculateFinaleTargets();
    }

    calculateFinaleTargets() {
        const scale = Math.min(this.width, this.height) / 4;
        const cx = this.width / 2;
        const cy = this.height / 2;

        this.particles.forEach((p) => {
            const isBottom = Math.random() < 0.4;
            let tx, ty;

            if (isBottom) {
                const xFactor = (Math.random() * 2 - 1) * 0.8;
                tx = cx + xFactor * scale;
                ty = cy + scale * 0.3;
            } else {
                const section = Math.random();
                const radius = 0.3 * scale;
                const yBase = cy - scale * 0.1;

                if (section < 0.25) {
                    const xFactor = -0.8 + Math.random() * 0.5;
                    tx = cx + xFactor * scale;
                    ty = yBase;
                } else if (section > 0.75) {
                    const xFactor = 0.3 + Math.random() * 0.5;
                    tx = cx + xFactor * scale;
                    ty = yBase;
                } else {
                    const angle = Math.PI + Math.random() * Math.PI;
                    tx = cx + Math.cos(angle) * radius;
                    ty = yBase + Math.sin(angle) * radius;
                }
            }

            const fuzz = Math.random() * 8;
            p.tx = tx + (Math.random() - 0.5) * fuzz;
            p.ty = ty + (Math.random() - 0.5) * fuzz;
            p.vx = 0; p.vy = 0;
        });
    }
}
