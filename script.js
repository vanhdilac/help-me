const el = document.getElementById('floating-h1');

let posX = 50;
let posY = 50;
let velX = 5; // Vận tốc ngang hiện tại
let velY = 5; // Vận tốc dọc hiện tại

let isHovered = false;
let isDragging = false;
let startX, startY;

// Các biến phục vụ tính toán lực ném
let lastMouseX = 0;
let lastMouseY = 0;
const friction = 0.99; // Lực ma sát (giúp thẻ chậm dần lại nếu ném quá mạnh, 1 là không ma sát)
const minVelocity = 0.5; // Tốc độ tối thiểu để duy trì chuyển động tự động ban đầu

function update() {
    const maxX = window.innerWidth - el.offsetWidth;
    const maxY = window.innerHeight - el.offsetHeight;

    // CHẾ ĐỘ 1: TỰ ĐỘNG BAY (Khi KHÔNG hover và KHÔNG drag)
    if (!isHovered && !isDragging) {
        // Áp dụng ma sát để giảm tốc độ nếu vừa được ném mạnh
        velX *= friction;
        velY *= friction;

        // Nếu tốc độ bị giảm xuống quá thấp do ma sát, trả lại tốc độ mặc định để nó không bị đứng im hẳn
        if (Math.abs(velX) < minVelocity) velX = velX > 0 ? minVelocity : -minVelocity;
        if (Math.abs(velY) < minVelocity) velY = velY > 0 ? minVelocity : -minVelocity;

        posX += velX;
        posY += velY;
        
        // Va chạm cạnh trái / phải
        if (posX >= maxX) { posX = maxX; velX = -velX; }
        else if (posX <= 0) { posX = 0; velX = -velX; }
        
        // Va chạm cạnh trên / dưới
        if (posY >= maxY) { posY = maxY; velY = -velY; }
        else if (posY <= 0) { posY = 0; velY = -velY; }
        
        el.style.left = posX + 'px';
        el.style.top = posY + 'px';
    }
    
    // CHẾ ĐỘ 2: ĐANG KÉO THẢ (Drag)
    // Liên tục tính toán vận tốc chuột dựa trên khoảng cách giữa các khung hình
    if (isDragging) {
        // Vận tốc = (Vị trí chuột hiện tại) - (Vị trí chuột ở khung hình trước)
        // Nhân thêm hệ số (ví dụ: 0.8) để lực ném vừa vặn, không bị quá nhanh
        velX = (posX - lastMouseX) * 0.8;
        velY = (posY - lastMouseY) * 0.8;

        // Lưu lại vị trí hiện tại để làm mốc cho khung hình tiếp theo
        lastMouseX = posX;
        lastMouseY = posY;
    }

    requestAnimationFrame(update);
}

// --- Xử lý Hover ---
el.addEventListener('mouseenter', () => {
    isHovered = true;
});

el.addEventListener('mouseleave', () => {
    isHovered = false;
});

// --- Xử lý Kéo thả và Ném ---
el.addEventListener('mousedown', (e) => {
    isDragging = true;
    el.style.cursor = 'grabbing';
    
    startX = e.clientX - posX;
    startY = e.clientY - posY;

    // Khởi tạo mốc vị trí chuột ban đầu khi vừa click vào
    lastMouseX = posX;
    lastMouseY = posY;
});

window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    
    posX = e.clientX - startX;
    posY = e.clientY - startY;
    
    // Giới hạn trong màn hình ngay khi đang kéo
    const maxX = window.innerWidth - el.offsetWidth;
    const maxY = window.innerHeight - el.offsetHeight;
    if (posX < 0) posX = 0;
    if (posX > maxX) posX = maxX;
    if (posY < 0) posY = 0;
    if (posY > maxY) posY = maxY;
    
    el.style.left = posX + 'px';
    el.style.top = posY + 'px';
});

window.addEventListener('mouseup', () => {
    if (isDragging) {
        isDragging = false;
        el.style.cursor = 'grab';
        
        // Tránh lỗi nếu người dùng nhấn chuột rồi thả ra ngay tại chỗ không di chuyển (vận tốc bằng 0)
        if (Math.abs(velX) < 1 && Math.abs(velY) < 1) {
            velX = (Math.random() > 0.5 ? 4 : -4);
            velY = (Math.random() > 0.5 ? 3 : -3);
        }
    }
});

// Chạy vòng lặp chuyển động vật lý
requestAnimationFrame(update);