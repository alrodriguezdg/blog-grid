const wpUrl = 'http://localhost:8000/'; // URL de la API de WordPress
const urlParams = new URLSearchParams(window.location.search);
const currentPage = urlParams.get('page') || 1;
const postsPerPage = 10;
const totalPages = 10;

const grid = document.getElementById('grid'); // Elemento donde se mostrarán los posts
const pagination = document.getElementById('pagination'); // Elemento donde se mostrarán los posts

function htmlText(html){
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

function printCard(title, description, date, author) {
    const cardItem = document.createElement('div'); // Creación del elemento div
    cardItem.classList.add('cards__item'); // Alineado con la clase del HTML
    cardItem.innerHTML = `
        <h2>${title}</h2>
        <div class="excerpt">${description}</div>
        <div class="card__footer">
            <span>${date}</span>
            <span>${author}</span>
        </div>
    `;
    grid.appendChild(cardItem);
}

function pagesButtons() {
    urlParams.set('page', currentPage);
    window.history.pushState({}, '', `?${urlParams.toString()}`);
    
    const pagination = document.getElementById('pagination');
    pagination.innerHTML = '';
    
    for (let i = 1; i <= totalPages; i++) {
        const button = document.createElement('button');
        button.textContent = i;
        button.addEventListener('click', () => getPosts(i));
        pagination.appendChild(button);
    }

    const newPagination = document.getElementById('pagination');
    newPagination.appendChild(pagination);
}

async function getPosts(page = 1) {
 const url = `${wpUrl}wp-json/wp/v2/posts?per_page=10&page=${page}`;   
 const response = await fetch(url);
 if (!response.ok) throw new Error('No hay respuesta'); // Si la respuesta no es correcta, se lanza un error
 const totalPages = response.headers.get('X-WP-TotalPages') || '1'; // Obtener el número total de páginas
 const data = await response.json();
 
 return { data, totalPages };
}

function clearGrid() {
    grid.innerHTML = ''; // Limpiar el grid
}

async function getPosts(page = 1) {
    try {
        const url = `${wpUrl}wp-json/wp/v2/posts?per_page=10&page=${page}`;  
        const response = await fetch(url);
        const data = await response.json();
        const responseAuthor = await fetch(wpUrl + 'wp-json/wp/v2/users');
        const dataAuthor = await responseAuthor.json();       
        const urlParams = new URLSearchParams(window.location.search);
        
        data.forEach(post => {
            // Buscar el autor por id en la lista de usuarios
            const authorObj = Array.isArray(dataAuthor) // Verificar si dataAuthor es un array
                ? dataAuthor.find(u => u && u.id === post.author) // Buscar el autor por id
                : null; // Si no se encuentra el autor, se asigna null
            const authorName = authorObj?.name || 'Anónimo'; // Si no se encuentra el autor, se asigna 'Anónimo'

            const date = new Date(post.date).toLocaleDateString('en-US', { // Formatear la fecha
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            printCard(
                post.title?.rendered || 'Sin título', // Si no se encuentra el título, se asigna 'Sin título'
                post.excerpt?.rendered || '', // Si no se encuentra la descripción, se asigna una cadena vacía
                date || '', // Si no se encuentra la fecha, se asigna una cadena vacía
                authorName // Nombre del autor
            );
        });
        pagesButtons();
    } catch (error) {
        console.error(error);
    }
}

getPosts();

function buttonModal() {
    const button = document.getElementById('button-modal');
    const close = document.getElementById('close-modal');
    button.addEventListener('click', () => {
        document.getElementById('modal').style.display = 'block';
    });
    close.addEventListener('click', () => {
        document.getElementById('modal').style.display = 'none';
    });
}

buttonModal();

const swiper = new Swiper('.swiper', {
    // Optional parameters
    direction: 'horizontal',
    loop: true,

    // If we need pagination
    pagination: {
        el: '.swiper-pagination',
    },

    // Navigation arrows
    navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
    },
});
