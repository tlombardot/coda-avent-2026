package readbinary;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Arrays;
import java.util.Objects;

public class ReadBinary {
    private final String filePath;

    public ReadBinary(String filePath) {
        this.filePath = filePath;
    }

    public String read() {
        try{
            return Files.readString(Paths.get(filePath), StandardCharsets.UTF_8);
        } catch (IOException e) {
            System.err.println("Error reading file: " + e.getMessage());
        }
        return "";
    }

    public String convertBinaryToText() {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Arrays.stream(read().trim().split("\\s+"))
                .filter(s -> !s.isEmpty())
                .mapToInt(s -> Integer.parseInt(s,2))
                .forEach(out::write);
        return out.toString(StandardCharsets.UTF_8);
    }

    static void main() throws Exception {
        var resource = Objects.requireNonNull(ReadBinary.class.getResource("/message"));
        ReadBinary readBinary = new ReadBinary(Path.of(resource.toURI()).toString());
        System.out.println(readBinary.convertBinaryToText());
    }
}
