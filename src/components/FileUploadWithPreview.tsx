import React, { useState } from 'react'
import { toast } from 'react-toastify';

const FileUploadWithPreview = ({ defaultImage, selectedFile, setSelectedFile }: {
    defaultImage?: string, selectedFile: File | null,
    setSelectedFile: React.Dispatch<React.SetStateAction<File | null>>
}) => {
  
  const [preview, setPreview] = useState<string | null>(defaultImage ? defaultImage : null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
     
      if (file) {
          if (file.size / 1024 > 100) {
            toast.error("File Size over 100KB")
            return 
        }
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
      if (file) {
        if (file.size / 1024 > 100) {
            toast.error("File Size over 100KB")
            return 
        }
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white space-y-4">

          {/* Drag-and-Drop Area */}
          {preview && (
        <div className="mt-4">
          <img
            src={preview}
            alt="File Preview"
            className="mt-2 w-full max-h-24 object-contain rounded-md"
          />
        </div>
          )}
          
      <div
        className="border-2 border-dashed border-gray-300 p-6 rounded-lg text-center hover:border-blue-500 transition cursor-pointer"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <p className="text-gray-600">
          Drag & drop a file here, or{" "}
          <label
            htmlFor="file-upload"
            className="text-blue-500 underline cursor-pointer"
          >
            browse
          </label>
        </p>
        <input
          id="file-upload"
          type="file"
          className="hidden"
          onChange={handleFileChange}
          accept="image/*"
        />
      </div>

      {/* File Preview */}
     

      {/* Selected File Info */}
      {selectedFile && (
        <div className="text-gray-700 mt-4">
          <p>
            <strong>Name:</strong> {selectedFile.name}
          </p>
          <p>
            <strong>Size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB
          </p>
        </div>
      )}
    </div>
  );
};

export default FileUploadWithPreview;