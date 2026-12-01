package readbinary;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;

public class ReadBinary {
    private final String filePath;

    public ReadBinary(String filePath) {
        this.filePath = filePath;
    }

    public String read() {
        try{
            String content = Files.readString(Paths.get(filePath), StandardCharsets.UTF_8);
            return content;
        } catch (java.io.IOException e) {
            System.err.println("Error reading file: " + e.getMessage());
        }
        return "";
    }

    public String convertBinaryToText() {
        String content = read().trim();
        StringBuilder text = new StringBuilder();
        for (int i = 0; i < content.length(); i += 8) {
            String byteString = content.substring(i, i + 8);
            int charCode = Integer.parseInt(byteString, 2);
            text.append((char) charCode);
        }
        return text.toString();
    }
}
