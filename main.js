// Cấu hình URL Web App Google Apps Script của bạn tại đây sau khi triển khai xong
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby4kmy8MTsXmUdBeDCpgzeMRxs4wEEd97FMyARjxMBC6E2Sb9e0bs6_VO2Ta9MluK7aUw/exec';

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Header Scroll Logic
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. Intersection Observer for Scroll Reveal Animations
    const revealElements = document.querySelectorAll('.reveal');

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // 3. Parallax Image Logic
    const parallaxItems = document.querySelectorAll('.parallax-item img');
    
    window.addEventListener('scroll', () => {
        let scrollY = window.scrollY;
        parallaxItems.forEach(img => {
            // Very subtle parallax
            let speed = 0.05;
            let offset = (scrollY - img.parentElement.offsetTop) * speed;
            if(offset > -50 && offset < 50) {
                img.style.transform = `translateY(${offset}px) scale(1.1)`;
            }
        });
    });

    // 4. Modal Logic
    const modalOverlay = document.getElementById('bookingModal');
    const openBtns = document.querySelectorAll('.open-modal-btn');
    const closeBtn = document.getElementById('closeModal');

    const openModal = (e) => {
        e.preventDefault();
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    };

    const closeModalFunc = () => {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    openBtns.forEach(btn => btn.addEventListener('click', openModal));
    
    closeBtn.addEventListener('click', closeModalFunc);
    
    // Close modal when clicking outside
    modalOverlay.addEventListener('click', (e) => {
        if(e.target === modalOverlay) {
            closeModalFunc();
        }
    });

    // Handle Form Submit
    const form = document.querySelector('.booking-form');
    if(form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get form values
            const formData = new FormData(form);
            const payload = {
                fullName: formData.get('fullName'),
                phone: formData.get('phone'),
                service: formData.get('service')
            };

            // Get submit button to show loading status
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.textContent;
            
            // Show loading state
            submitBtn.disabled = true;
            submitBtn.textContent = 'Đang gửi...';

            // Check if script URL is configured
            if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_SCRIPT_WEB_APP_URL') {
                // If not configured, show alert and mock success
                console.warn('Google Apps Script URL chưa được cấu hình. Đang chạy ở chế độ Demo.');
                setTimeout(() => {
                    alert('Cảm ơn bạn. Yêu cầu đặt lịch đã được nhận (Chế độ Demo - Chưa cấu hình Google Sheet).');
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                    closeModalFunc();
                    form.reset();
                }, 1000);
                return;
            }

            // Send request to Google Apps Script
            fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8' // Bypasses CORS preflight check
                },
                body: JSON.stringify(payload)
            })
            .then(response => response.json())
            .then(data => {
                if (data.status === 'success') {
                    alert('Cảm ơn bạn. Yêu cầu đặt lịch đã được gửi. Chuyên viên sẽ liên hệ với bạn trong thời gian sớm nhất.');
                    form.reset();
                    closeModalFunc();
                } else {
                    alert('Có lỗi xảy ra khi gửi thông tin: ' + (data.message || 'Lỗi không xác định'));
                }
            })
            .catch(error => {
                console.error('Error submitting form:', error);
                alert('Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối mạng hoặc thử lại sau.');
            })
            .finally(() => {
                // Restore button state
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            });
        });
    }
});
