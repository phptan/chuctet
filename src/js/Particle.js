import { Config } from './Config.js';

export class Particle {
    constructor(x, y, type = 'normal', canvasWidth, canvasHeight) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;

        // Physics
        const angle = Math.random() * Math.PI * 2;
        const speed = type === 'explode' ? (Math.random() * 15 + 5) : (Math.random() * 0.5);

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.alpha = Math.random();
        this.size = Math.random() * 2 + 0.5;
        this.friction = 0.96;
        this.life = 1;

        this.tx = 0;
        this.ty = 0;
    }

    update(state, width, height) {
        this.canvasWidth = width;
        this.canvasHeight = height;

        this.x += this.vx;
        this.y += this.vy;

        if (state === 'EXPLODED' || state === 'MESSAGING') {
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.vx += (Math.random() - 0.5) * 0.05;
            this.vy += (Math.random() - 0.5) * 0.05;
        }

        if (state === 'FINALE') {
            this.x += (this.tx - this.x) * 0.05;
            this.y += (this.ty - this.y) * 0.05;
        }

        if (state === 'MESSAGING') {
            if (this.x < 0) this.x = this.canvasWidth;
            if (this.x > this.canvasWidth) this.x = 0;
            if (this.y < 0) this.y = this.canvasHeight;
            if (this.y > this.canvasHeight) this.y = 0;
        }
    }

    draw(ctx, state) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);

        let currentAlpha = this.alpha * this.life;
        if (state === 'MESSAGING') {
            currentAlpha *= 0.3;
        }

        ctx.fillStyle = `rgba(${Config.GOLD_COLOR}, ${currentAlpha})`;
        ctx.fill();
    }
}
