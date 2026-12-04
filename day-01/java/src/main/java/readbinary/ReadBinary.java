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
        String content = read();
        String[] byteStrings = content.split("\\s+");
        byte[] bytes = new byte[byteStrings.length];
        for (int i = 0; i < byteStrings.length; i++) {
            bytes[i] = (byte) Integer.parseInt(byteStrings[i], 2);
        }
        return new String(bytes, StandardCharsets.UTF_8);
    }

    public static void main(String[] args) {
        ReadBinary readBinary = new ReadBinary(args[0]);
        System.out.println(readBinary.convertBinaryToText());
    }
}
