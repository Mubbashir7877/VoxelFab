import * as THREE from 'three';

export function createTextureUploadPanel(params, onTextureUpdated) {
    // === Toggle Button ===
    const toggle = document.createElement('button');
    toggle.textContent = '+ Texture Panel';
    toggle.style.position = 'absolute';
    toggle.style.top = '1rem';
    toggle.style.left = '1rem';
    toggle.style.zIndex = '9999';
    toggle.style.padding = '0.5rem 0.75rem';
    toggle.style.background = '#444';
    toggle.style.color = '#fff';
    toggle.style.border = 'none';
    toggle.style.borderRadius = '4px';
    toggle.style.cursor = 'pointer';
    toggle.style.fontSize = '0.9rem';

    // === Upload Panel ===
    const panel = document.createElement('div');
    panel.style.position = 'absolute';
    panel.style.top = '3.5rem';
    panel.style.left = '1rem';
    panel.style.zIndex = '9999';
    panel.style.padding = '1rem';
    panel.style.background = 'rgba(255,255,255,0.95)';
    panel.style.borderRadius = '8px';
    panel.style.fontFamily = 'sans-serif';
    panel.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
    panel.style.width = '220px';
    panel.style.display = 'none'; // Hidden by default

    // === File Inputs ===
    const contentInput = document.createElement('input');
    contentInput.type = 'file';
    contentInput.accept = 'image/*';
    contentInput.style.display = 'block';
    contentInput.style.marginBottom = '0.5rem';

    const styleInput = document.createElement('input');
    styleInput.type = 'file';
    styleInput.accept = 'image/*';
    styleInput.style.display = 'block';
    styleInput.style.marginBottom = '0.5rem';

    // === Generate Button ===
    const button = document.createElement('button');
    button.textContent = 'Generate Texture';
    button.style.padding = '0.5rem 1rem';
    button.style.cursor = 'pointer';
    button.style.background = '#444';
    button.style.color = '#fff';
    button.style.border = 'none';
    button.style.borderRadius = '4px';
    button.style.marginBottom = '0.5rem';

    // === Progress Bar ===
    const progressContainer = document.createElement('div');
    progressContainer.style.width = '100%';
    progressContainer.style.background = '#ddd';
    progressContainer.style.borderRadius = '4px';
    progressContainer.style.overflow = 'hidden';
    progressContainer.style.height = '10px';
    progressContainer.style.marginTop = '0.25rem';

    const progressBar = document.createElement('div');
    progressBar.style.height = '100%';
    progressBar.style.width = '0%';
    progressBar.style.background = '#76c7c0';
    progressBar.style.transition = 'width 0.3s ease-in-out';
    progressContainer.appendChild(progressBar);

    // === Toggle Logic ===
    toggle.onclick = () => {
        const isHidden = panel.style.display === 'none';
        panel.style.display = isHidden ? 'block' : 'none';
        toggle.textContent = isHidden ? '− Texture Panel' : '+ Texture Panel';
    };

    // === Upload Handler ===
    button.onclick = async () => {
        if (!contentInput.files[0] || !styleInput.files[0]) {
            alert('Please select both content and style images.');
            return;
        }

        const formData = new FormData();
        formData.append('content', contentInput.files[0]);
        formData.append('style', styleInput.files[0]);

        progressBar.style.width = '30%';

        try {
            const res = await fetch('http://localhost:5000/upload-texture', {
                method: 'POST',
                body: formData
            });

            progressBar.style.width = '60%';

            const json = await res.json();

            if (json.success) {
                const tex = new THREE.TextureLoader().load(json.url, () => {
                    tex.needsUpdate = true;
                    params.useTexture = true;
                    params.texture = tex;
                    onTextureUpdated();

                    progressBar.style.width = '100%';
                    setTimeout(() => progressBar.style.width = '0%', 1000);
                });
            } else {
                alert('Error: ' + (json.error || 'Texture generation failed.'));
                progressBar.style.width = '0%';
            }
        } catch (err) {
            alert('Upload failed: ' + err.message);
            progressBar.style.width = '0%';
        }
    };

    // === Assemble Panel ===
    panel.append('Content Image:', contentInput);
    panel.append('Style Image:', styleInput);
    panel.append(button);
    panel.append(progressContainer);

    document.body.append(toggle);
    document.body.append(panel);
}
