gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById("hero-canvas");
const context = canvas.getContext("2d");
const frameTextLeft = document.getElementById("frameTextLeft");
const frameTextRight = document.getElementById("frameTextRight");
function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
}

const frameCount = 76;
const images = [];
const airbnb = { frame: 0 };

const currentFrame = index => {
    let time = (index * 0.10).toFixed(2);
    return `frames/frame_${time}s.jpg`;
};

for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images.push(img);
}

gsap.to(airbnb, {
    frame: frameCount - 1,
    snap: "frame",
    ease: "none",
    scrollTrigger: {
        trigger: ".hero-section",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
        pin: ".canvas-wrapper",
        pinSpacing: true
    },
    onUpdate: render
});

function render() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    const img = images[airbnb.frame];
    if (!img) return;

    const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
    const x = (canvas.width / 2) - (img.width / 2) * scale;
    const y = (canvas.height / 2) - (img.height / 2) * scale;
    
    context.drawImage(img, x, y, img.width * scale, img.height * scale);

    // Show text at selected frame ranges
    if (airbnb.frame >= 14 && airbnb.frame <= 28) {
        frameTextLeft.classList.add("show");
    } else {
        frameTextLeft.classList.remove("show");
    }

    if (airbnb.frame >= 38 && airbnb.frame <= 54) {
        frameTextRight.classList.add("show");
    } else {
        frameTextRight.classList.remove("show");
    }
}

window.onload = () => { resize(); render(); };
window.onresize = () => { resize(); render(); };
// contact us
// This prevents the "flash" of a white screen between pages
window.addEventListener("load", () => {
    gsap.from("body", { opacity: 0, duration: 0.5 });
});

// Optional: Add a fade out when clicking a link
document.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', e => {
        if (link.href.includes(window.location.origin)) {
            e.preventDefault();
            const destination = link.href;
            gsap.to("body", { opacity: 0, duration: 0.4, onComplete: () => {
                window.location.href = destination;
            }});
        }
    });
});
// log in
// 1. Smooth Entrance
gsap.from(".auth-card", {
    duration: 1,
    y: 30,
    opacity: 0,
    ease: "power3.out"
});

const loginSec = document.getElementById('login-section');
const regSec = document.getElementById('register-section');

// 2. Switch to Register (Username, Email, Password)
document.getElementById('show-register').onclick = () => {
    gsap.to(loginSec, { opacity: 0, y: -10, duration: 0.3, onComplete: () => {
        loginSec.style.display = 'none';
        regSec.style.display = 'block';
        gsap.fromTo(regSec, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
    }});
};

// 3. Switch back to Log In
document.getElementById('show-login').onclick = () => {
    gsap.to(regSec, { opacity: 0, y: -10, duration: 0.3, onComplete: () => {
        regSec.style.display = 'none';
        loginSec.style.display = 'block';
        gsap.fromTo(loginSec, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
    }});
};

// 4. Magnetic Tilt (Professional 3D effect)
const card = document.getElementById('auth-card');
document.addEventListener('mousemove', (e) => {
    const x = (window.innerWidth / 2 - e.pageX) / 40;
    const y = (window.innerHeight / 2 - e.pageY) / 40;
    gsap.to(card, {
        duration: 0.8,
        rotateY: x,
        rotateX: -y,
        ease: "power1.out",
        transformPerspective: 1000
    });
});
// 1. Create Floating Elements Dynamically
const wrapper = document.querySelector('.login-page-wrapper');

for (let i = 0; i < 5; i++) {
    const shard = document.createElement('div');
    shard.className = 'shard';
    // Style shards via JS for variety
    Object.assign(shard.style, {
        position: 'absolute',
        width: Math.random() * 200 + 50 + 'px',
        height: '1px',
        background: 'rgba(255,255,255,0.1)',
        top: Math.random() * 100 + '%',
        left: Math.random() * 100 + '%',
        transform: `rotate(${Math.random() * 360}deg)`,
        filter: 'blur(2px)',
        zIndex: '2'
    });
    wrapper.appendChild(shard);
}

// 2. Parallax Mouse Movement
document.addEventListener('mousemove', (e) => {
    const { clientX, clientY } = e;
    const xPos = (clientX / window.innerWidth - 0.5) * 40;
    const yPos = (clientY / window.innerHeight - 0.5) * 40;

    // Tilt the Card
    gsap.to(".auth-card", {
        rotateY: xPos,
        rotateX: -yPos,
        duration: 0.7,
        ease: "power2.out"
    });

    // Move the Shards in the opposite direction
    gsap.to(".shard", {
        x: -xPos * 2,
        y: -yPos * 2,
        duration: 1.5,
        stagger: 0.05
    });
});

// 3. Staggered Entrance for Form Fields
gsap.from(".input-group", {
    opacity: 0,
    y: 20,
    stagger: 0.15,
    duration: 1,
    delay: 0.5,
    ease: "expo.out"
});
// medical
// Register the ScrollToPlugin
gsap.registerPlugin(ScrollToPlugin);

const sampleBoxes = document.querySelectorAll('.sample-box');
const formSection = document.getElementById('section-form');
const fileInput = document.getElementById('medical-file');
const fileStatus = document.getElementById('file-status');

// 1. Selection & Scroll Logic
sampleBoxes.forEach(box => {
    box.addEventListener('click', () => {
        // Highlight the selected box
        sampleBoxes.forEach(b => b.classList.remove('selected'));
        box.classList.add('selected');

        // Capture data type
        const type = box.getAttribute('data-type');
        document.getElementById('active-type').innerText = type;
        document.getElementById('type-hint').innerText = type.toLowerCase();

        // Reveal the form section in the DOM
        formSection.style.display = 'flex';
        
        // Smoothly scroll down to the form
        gsap.to(window, {
            scrollTo: { y: "#section-form", autoKill: false },
            duration: 1.5,
            ease: "power4.inOut"
        });

        // Fade the form section in
        gsap.to(formSection, { opacity: 1, duration: 1 });

        // Stagger the form elements for a professional reveal
        gsap.from(".form-container > *", {
            opacity: 0,
            y: 40,
            stagger: 0.15,
            duration: 1,
            delay: 0.5,
            ease: "expo.out"
        });
    });
});

// 2. File Selection UI Logic
fileInput.onchange = function() {
    if (this.files.length > 0) {
        fileStatus.innerHTML = `
            <span style="color: #fff; font-weight: 600;">
                Ready: ${this.files[0].name}
            </span>
        `;
        // Quick "success" pop animation
        gsap.fromTo(fileStatus, { scale: 0.9 }, { scale: 1, duration: 0.3, ease: "back.out" });
    }
};

// 3. Back to Top Logic
document.getElementById('scroll-up-btn').onclick = () => {
    gsap.to(window, {
        scrollTo: 0,
        duration: 1.2,
        ease: "power3.inOut"
    });
};
gsap.registerPlugin(ScrollTrigger);

// About section animations
gsap.to(".about-card", {
    y: -70,
    ease: "none",
    scrollTrigger: {
        trigger: ".about-section",
        start: "top bottom",
        end: "bottom top",
        scrub: 1.2
    }
});

gsap.from(".about-card", {
    opacity: 0,
    y: 80,
    duration: 1.2,
    ease: "power3.out",
    scrollTrigger: {
        trigger: ".about-section",
        start: "top 75%",
        toggleActions: "play none none reverse"
    }
});

gsap.to(".about-glow", {
    x: 30,
    y: -20,
    repeat: -1,
    yoyo: true,
    duration: 4,
    ease: "sine.inOut"
});

gsap.to(".about-bg-lock", {
    scale: 1.14,
    y: -20,
    ease: "none",
    scrollTrigger: {
        trigger: ".about-section",
        start: "top bottom",
        end: "bottom top",
        scrub: 1.4
    }
});
if (document.querySelector(".cinematic-footer")) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.to(".footer-glow-1", {
        x: 50,
        y: 20,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    gsap.to(".footer-glow-2", {
        x: -40,
        y: -20,
        duration: 7,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    gsap.utils.toArray(".footer-reveal").forEach((item, i) => {
        gsap.to(item, {
            opacity: 1,
            y: 0,
            duration: 1,
            delay: i * 0.08,
            ease: "power3.out",
            scrollTrigger: {
                trigger: ".cinematic-footer",
                start: "top 85%",
                once: true
            }
        });
    });
}