// Show the clicked photo in the gallery dialog.
document.getElementById('galleryModal').addEventListener('show.bs.modal', event => {
    document.getElementById('galleryImage').src = event.relatedTarget.dataset.src;
});

// Close the small-screen menu after a link is chosen.
const menu = document.getElementById('bs-navbar');
menu.addEventListener('click', event => {
    if (event.target.closest('a') && menu.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
});
