package cloud.cholewa.reporter;

import org.junit.jupiter.api.Test;
import org.springframework.ai.model.openai.autoconfigure.OpenAiChatProperties;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class ReporterApplicationTests {

    @Test
    void contextLoads() {
    }

    /** Spring AI ignores a misplaced property without a word, so the values that reach it are checked here. */
    @Test
    void openAiSettingsAreEffective(@Autowired final OpenAiChatProperties properties) {
        assertThat(properties.getModel()).isEqualTo(System.getenv().getOrDefault("OPENAI_MODEL", "gpt-6-luna"));
        assertThat(properties.getTimeout()).isEqualTo(Duration.ofSeconds(25));
        assertThat(properties.getMaxRetries()).isEqualTo(2);
        assertThat(properties.getMaxCompletionTokens()).isEqualTo(2000);
        assertThat(properties.getReasoningEffort()).isEqualTo("low");
    }

}
