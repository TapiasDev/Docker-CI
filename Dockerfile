FROM nginx:1.21.6

RUN echo '<html><body><h1>Felipe Tapias y Martin!</h1><p>Estudio docker avanzado</p><p>CI</p></body></html>' > /usr/share/nginx/html/index.html
 
