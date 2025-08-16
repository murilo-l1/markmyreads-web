function uploadManager() {
    return {
        // State
        selectedFile: null,
        isDragging: false,
        loading: false,
        message: '',
        messageType: '',
        clippingsId: null,

        // Config
        apiBaseUrl: 'http://localhost:8080/api',

        // Event handlers
        handleDrop(event) {
            this.isDragging = false;
            const files = event.dataTransfer.files;
            if (files.length > 0) {
                this.selectedFile = files[0];
                this.uploadFile(); // Upload automático
            }
        },

        handleFileSelect(event) {
            const file = event.target.files[0];
            if (file) {
                this.selectedFile = file;
                this.uploadFile(); // Upload automático
            }
        },

        // Upload direto para API
        async uploadFile() {
            if (!this.selectedFile) {
                this.showMessage('Please select a file first!', 'error');
                return;
            }

            if (!this.selectedFile.type.includes('text') && !this.selectedFile.name.endsWith('.txt')) {
                this.showMessage('Please select a valid .txt file!', 'error');
                return;
            }

            this.loading = true;

            try {
                const formData = new FormData();
                formData.append('file', this.selectedFile);

                const response = await axios.post(`${this.apiBaseUrl}/clippings/upload`, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
                this.clippingsId = response.data['clippings_id'] || null;
                
                this.showMessage('File uploaded successfully!', 'success');
                console.log(this.clippingsId);
                
                // Limpar após sucesso
                setTimeout(() => {
                    this.clearForm();
                }, 2000);

            } catch (error) {
                const errorMessage = error.response?.data?.message || error.message || 'Upload failed';
                this.showMessage('Upload failed: ' + errorMessage, 'error');
                console.error('Upload error:', error);
            } finally {
                this.loading = false;
            }
        },

        getClippingsId() {
            return this.clippingsId;
        },

        showMessage(text, type) {
            this.message = text;
            this.messageType = type;
            setTimeout(() => {
                this.message = '';
                this.messageType = '';
            }, 6000);
        },

        clearForm() {
            this.selectedFile = null;
            this.message = '';
            this.messageType = '';
            // Limpar input file
            const fileInput = this.$refs.fileInput;
            if (fileInput) fileInput.value = '';
        }
    }
}