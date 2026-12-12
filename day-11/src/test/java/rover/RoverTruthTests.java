package rover;

import org.junit.jupiter.api.Test;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;

class RoverTruthTests {
    @Test
    void should_always_produce_the_same_final_state_for_the_same_inputs() throws Exception {
        var rover = new Rover();
        assertThat(
                rover.execute(fileContent("commands"))
        ).isEqualTo(new Result(new Position(24, 4), "E", "SAFE"));
    }

    private String fileContent(String fileName) throws IOException {
        try (var inputStream = getClass()
                .getClassLoader()
                .getResourceAsStream(fileName)) {

            if (inputStream != null) {
                return new String(inputStream.readAllBytes(), StandardCharsets.UTF_8);
            }
        }
        throw new FileNotFoundException(fileName);
    }
}
