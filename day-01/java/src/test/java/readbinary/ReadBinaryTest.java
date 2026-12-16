package readbinary;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;

public class ReadBinaryTest {

    @Test
    void should_read_a_file_content(@TempDir Path tempDir) throws IOException {
        Path file = tempDir.resolve("test");
        Files.writeString(file, "01000011 01101111 01100100 01100001");
        ReadBinary readBinary = new ReadBinary(file.toString());
        assertThat(readBinary.read()).isEqualTo("01000011 01101111 01100100 01100001");
    }

    @Test
    void should_convert_utf8_to_text(@TempDir Path tempDir) throws IOException {
        Path file = tempDir.resolve("utf8");
        Files.writeString(file, "01001110 01101111 11000011 10101011 01101100");
        ReadBinary readBinary = new ReadBinary(file.toString());
        assertThat(readBinary.convertBinaryToText()).isEqualTo("Noël");
    }

    @Test
    void should_decode_binary_message() {
        ReadBinary readBinary = new ReadBinary("src/main/resources/message");
        String decoded = readBinary.convertBinaryToText();
        assertThat(decoded)
                .startsWith("Cher·e ami·e,")
                .contains("Upside Down")
                .endsWith("Les Lutins (et le Père Noël)");
    }
}
