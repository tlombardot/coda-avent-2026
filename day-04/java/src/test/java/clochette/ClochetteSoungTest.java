package clochette;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;

public class ClochetteSoungTest {
    @Test
    public void testClochetteSoung() throws IOException {
        ClochetteSoung cs = new ClochetteSoung();
        String filePath = "clochettes";
        assertThat(cs.soung(10000)).isEqualTo(Files.readString(Paths.get(filePath), StandardCharsets.UTF_8));
    }
}
