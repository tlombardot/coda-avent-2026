package authentication;

import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Objects;
import java.util.stream.Stream;

public class FileUtils {
    public static Stream<String> getInputAsStream(String input) throws URISyntaxException, IOException {

        return Files.lines(Path.of(uriFrom(input)));
    }

    private static URI uriFrom(String input) throws URISyntaxException {
        return Objects.requireNonNull(urlFrom(input)).toURI();
    }

    private static URL urlFrom(String input) {
        return FileUtils.class
                .getClassLoader()
                .getResource(input);
    }
}